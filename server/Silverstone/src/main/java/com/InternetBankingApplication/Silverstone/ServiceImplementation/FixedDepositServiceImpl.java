package com.InternetBankingApplication.Silverstone.ServiceImplementation;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.InternetBankingApplication.Silverstone.DTOs.FixedDepositCreateRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.FixedDepositResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.FixedDepositWithdrawalRequestDTO;
import com.InternetBankingApplication.Silverstone.Entities.Account;
import com.InternetBankingApplication.Silverstone.Entities.Customer;
import com.InternetBankingApplication.Silverstone.Entities.FixedDeposit;
import com.InternetBankingApplication.Silverstone.Entities.User;
import com.InternetBankingApplication.Silverstone.Enums.AccountStatus;
import com.InternetBankingApplication.Silverstone.Enums.FixedDepositStatus;
import com.InternetBankingApplication.Silverstone.Exceptions.AccountNotActiveException;
import com.InternetBankingApplication.Silverstone.Exceptions.InsufficientBalanceException;
import com.InternetBankingApplication.Silverstone.Enums.TransactionType;
import com.InternetBankingApplication.Silverstone.Exceptions.InvalidCredentialsException;
import com.InternetBankingApplication.Silverstone.Exceptions.ResourceNotFoundException;
import com.InternetBankingApplication.Silverstone.Repositories.AccountRepository;
import com.InternetBankingApplication.Silverstone.Repositories.CustomerRepository;
import com.InternetBankingApplication.Silverstone.Repositories.FixedDepositRepository;
import com.InternetBankingApplication.Silverstone.Repositories.UserRepository;
import com.InternetBankingApplication.Silverstone.Services.AccountService;
import com.InternetBankingApplication.Silverstone.Services.FixedDepositService;
import com.InternetBankingApplication.Silverstone.Util.BankingUtil;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class FixedDepositServiceImpl implements FixedDepositService {

    private final FixedDepositRepository fixedDepositRepository;
    private final CustomerRepository customerRepository;
    private final AccountRepository accountRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AccountService accountService;

    @Override
    @Transactional
    public FixedDepositResponseDTO createFixedDeposit(Long customerId, FixedDepositCreateRequestDTO request) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + customerId));

        Account sourceAccount = accountRepository.findById(request.getSourceAccountId())
                .orElseThrow(() -> new ResourceNotFoundException("Source account not found with ID: " + request.getSourceAccountId()));

        if (sourceAccount.getCustomer() == null || !sourceAccount.getCustomer().getCustomerId().equals(customerId)) {
            throw new IllegalArgumentException("Source account does not belong to this customer");
        }

        if (sourceAccount.getStatus() != AccountStatus.ACTIVE) {
            throw new AccountNotActiveException("Source account is not active");
        }

        BigDecimal principal = request.getPrincipal().setScale(2, RoundingMode.HALF_UP);

        if (sourceAccount.getBalance().compareTo(principal) < 0) {
            throw new InsufficientBalanceException("Insufficient balance in source account");
        }

        sourceAccount.setBalance(sourceAccount.getBalance().subtract(principal));
        accountRepository.save(sourceAccount);

        LocalDate startDate = request.getStartDate() != null ? request.getStartDate() : LocalDate.now();
        LocalDate maturityDate = startDate.plusDays(request.getTenureDays());
        BigDecimal maturityAmount = calculateMaturityAmount(principal, request.getAnnualInterestRate(), request.getTenureDays());

        FixedDeposit fd = new FixedDeposit();
        fd.setFdNumber(generateUniqueFdNumber());
        fd.setCustomer(customer);
        fd.setSourceAccount(sourceAccount);
        fd.setPrincipal(principal);
        fd.setAnnualInterestRate(request.getAnnualInterestRate());
        fd.setTenureDays(request.getTenureDays());
        fd.setStartDate(startDate);
        fd.setMaturityDate(maturityDate);
        fd.setMaturityAmount(maturityAmount);
        fd.setStatus(FixedDepositStatus.ACTIVE);
        fd.setAutoRenew(request.getAutoRenew() != null && request.getAutoRenew());
        fd.setGracePeriodDays(request.getGracePeriodDays() != null ? request.getGracePeriodDays() : 10);
        fd.setNotes(request.getNotes());

        fd = fixedDepositRepository.save(fd);

        // ── Record transaction in ledger ──────────────────────────────────────
        try {
            accountService.recordTransaction(sourceAccount.getAccountId(), principal, TransactionType.FIXED_DEPOSIT,
                    "Fixed deposit created: " + fd.getFdNumber() + " (" + request.getTenureDays() + " days)");
        } catch (Exception ignored) {}

        return toDto(fd);
    }

    @Override
    public List<FixedDepositResponseDTO> getFixedDepositsByCustomerId(Long customerId) {
        return fixedDepositRepository.findByCustomer_CustomerIdOrderByStartDateDesc(customerId)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public FixedDepositResponseDTO getFixedDepositById(Long fdId) {
        FixedDeposit fd = fixedDepositRepository.findById(fdId)
                .orElseThrow(() -> new ResourceNotFoundException("Fixed deposit not found with ID: " + fdId));
        return toDto(fd);
    }

    @Override
    @Transactional
    public FixedDepositResponseDTO withdrawFixedDeposit(Long fdId, FixedDepositWithdrawalRequestDTO request) {
        FixedDeposit fd = fixedDepositRepository.findById(fdId)
                .orElseThrow(() -> new ResourceNotFoundException("Fixed deposit not found with ID: " + fdId));

        User user = userRepository.findByUserId(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + request.getUserId()));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new InvalidCredentialsException("Invalid credentials");
        }

        if (fd.getStatus() == FixedDepositStatus.CLOSED || fd.getStatus() == FixedDepositStatus.WITHDRAWN) {
            throw new IllegalStateException("FD is already closed");
        }

        BigDecimal payoutAmount;
        BigDecimal penaltyAmount = BigDecimal.ZERO;

        if (fd.getStatus() == FixedDepositStatus.MATURED || !LocalDate.now().isBefore(fd.getMaturityDate())) {
            payoutAmount = fd.getMaturityAmount();
        } else {
            long heldDays = Math.max(1, ChronoUnit.DAYS.between(fd.getStartDate(), LocalDate.now()));
            BigDecimal accruedInterest = calculateInterest(fd.getPrincipal(), fd.getAnnualInterestRate(), (int) heldDays);
            penaltyAmount = calculateEarlyWithdrawalPenalty(fd.getPrincipal(), accruedInterest);
            payoutAmount = fd.getPrincipal().add(accruedInterest).subtract(penaltyAmount).setScale(2, RoundingMode.HALF_UP);
        }

        Account sourceAccount = fd.getSourceAccount();
        sourceAccount.setBalance(sourceAccount.getBalance().add(payoutAmount));
        accountRepository.save(sourceAccount);

        fd.setPenaltyAmount(penaltyAmount.setScale(2, RoundingMode.HALF_UP));
        fd.setNetPayout(payoutAmount.setScale(2, RoundingMode.HALF_UP));
        fd.setStatus(FixedDepositStatus.WITHDRAWN);
        fd.setClosedDate(LocalDate.now());
        fixedDepositRepository.save(fd);

        return toDto(fd);
    }

    @Override
    @Transactional
    public void processMaturedDeposits() {
        LocalDate today = LocalDate.now();

        List<FixedDeposit> activeDue = fixedDepositRepository.findByStatusAndMaturityDateLessThanEqual(FixedDepositStatus.ACTIVE, today);
        for (FixedDeposit fd : activeDue) {
            if (!today.isBefore(fd.getMaturityDate())) {
                fd.setStatus(FixedDepositStatus.MATURED);
                fd.setMaturedOn(today);
                fixedDepositRepository.save(fd);
            }
        }

        List<FixedDeposit> matured = fixedDepositRepository.findByStatusAndMaturityDateLessThanEqual(FixedDepositStatus.MATURED, today);
        for (FixedDeposit fd : matured) {
            LocalDate graceEnd = fd.getMaturityDate().plusDays(fd.getGracePeriodDays());
            if (today.isAfter(graceEnd)) {
                if (Boolean.TRUE.equals(fd.getAutoRenew())) {
                    renew(fd);
                } else {
                    settle(fd);
                }
            }
        }
    }

    private void renew(FixedDeposit fd) {
        fd.setPrincipal(fd.getMaturityAmount().setScale(2, RoundingMode.HALF_UP));
        fd.setStartDate(LocalDate.now());
        fd.setMaturityDate(LocalDate.now().plusDays(fd.getTenureDays()));
        fd.setMaturityAmount(calculateMaturityAmount(fd.getPrincipal(), fd.getAnnualInterestRate(), fd.getTenureDays()));
        fd.setStatus(FixedDepositStatus.ACTIVE);
        fd.setMaturedOn(null);
        fd.setClosedDate(null);
        fd.setPenaltyAmount(BigDecimal.ZERO);
        fd.setNetPayout(BigDecimal.ZERO);
        fixedDepositRepository.save(fd);
    }

    private void settle(FixedDeposit fd) {
        Account sourceAccount = fd.getSourceAccount();
        sourceAccount.setBalance(sourceAccount.getBalance().add(fd.getMaturityAmount()));
        accountRepository.save(sourceAccount);

        fd.setStatus(FixedDepositStatus.CLOSED);
        fd.setClosedDate(LocalDate.now());
        fd.setNetPayout(fd.getMaturityAmount().setScale(2, RoundingMode.HALF_UP));
        fixedDepositRepository.save(fd);
    }

    private BigDecimal calculateMaturityAmount(BigDecimal principal, Double annualRate, Integer tenureDays) {
        return principal.add(calculateInterest(principal, annualRate, tenureDays)).setScale(2, RoundingMode.HALF_UP);
    }

    private BigDecimal calculateInterest(BigDecimal principal, Double annualRate, Integer days) {
        BigDecimal annualRateDecimal = BigDecimal.valueOf(annualRate).divide(BigDecimal.valueOf(100), 10, RoundingMode.HALF_UP);
        BigDecimal dayFraction = BigDecimal.valueOf(days).divide(BigDecimal.valueOf(365), 10, RoundingMode.HALF_UP);
        return principal.multiply(annualRateDecimal).multiply(dayFraction).setScale(2, RoundingMode.HALF_UP);
    }

    private BigDecimal calculateEarlyWithdrawalPenalty(BigDecimal principal, BigDecimal accruedInterest) {
        BigDecimal onePercentOfPrincipal = principal.multiply(BigDecimal.valueOf(0.01)).setScale(2, RoundingMode.HALF_UP);
        BigDecimal twentyFivePercentOfInterest = accruedInterest.multiply(BigDecimal.valueOf(0.25)).setScale(2, RoundingMode.HALF_UP);
        BigDecimal penalty = onePercentOfPrincipal.max(twentyFivePercentOfInterest);

        if (penalty.compareTo(accruedInterest) > 0) {
            penalty = accruedInterest;
        }
        return penalty.setScale(2, RoundingMode.HALF_UP);
    }

    private String generateUniqueFdNumber() {
        String fdNumber;
        do {
            fdNumber = "FD-" + System.currentTimeMillis();
        } while (fixedDepositRepository.existsByFdNumber(fdNumber));
        return fdNumber;
    }

    private FixedDepositResponseDTO toDto(FixedDeposit fd) {
        return new FixedDepositResponseDTO(
                fd.getFdId(),
                fd.getFdNumber(),
                fd.getCustomer().getCustomerId(),
                fd.getSourceAccount().getAccountId(),
                fd.getSourceAccount().getAccountNumber(),
                fd.getPrincipal(),
                fd.getAnnualInterestRate(),
                fd.getTenureDays(),
                fd.getStartDate(),
                fd.getMaturityDate(),
                fd.getMaturedOn(),
                fd.getClosedDate(),
                fd.getMaturityAmount(),
                fd.getStatus(),
                fd.getAutoRenew(),
                fd.getGracePeriodDays(),
                fd.getPenaltyAmount(),
                fd.getNetPayout(),
                fd.getNotes()
        );
    }
}