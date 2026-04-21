package com.InternetBankingApplication.Silverstone.ServiceImplementation;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.InternetBankingApplication.Silverstone.DTOs.SipContributionDTO;
import com.InternetBankingApplication.Silverstone.DTOs.SipCreateRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.SipResponseDTO;
import com.InternetBankingApplication.Silverstone.Entities.Account;
import com.InternetBankingApplication.Silverstone.Entities.Customer;
import com.InternetBankingApplication.Silverstone.Entities.SipContribution;
import com.InternetBankingApplication.Silverstone.Entities.SipPlan;
import com.InternetBankingApplication.Silverstone.Enums.InvestmentType;
import com.InternetBankingApplication.Silverstone.Enums.SipFrequency;
import com.InternetBankingApplication.Silverstone.Enums.SipStatus;
import com.InternetBankingApplication.Silverstone.Exceptions.AccountNotActiveException;
import com.InternetBankingApplication.Silverstone.Exceptions.InsufficientBalanceException;
import com.InternetBankingApplication.Silverstone.Exceptions.ResourceNotFoundException;
import com.InternetBankingApplication.Silverstone.Repositories.AccountRepository;
import com.InternetBankingApplication.Silverstone.Repositories.CustomerRepository;
import com.InternetBankingApplication.Silverstone.Repositories.SipContributionRepository;
import com.InternetBankingApplication.Silverstone.Repositories.SipPlanRepository;
import com.InternetBankingApplication.Silverstone.Enums.TransactionType;
import com.InternetBankingApplication.Silverstone.Services.AccountService;
import com.InternetBankingApplication.Silverstone.Services.MarketPriceService;
import com.InternetBankingApplication.Silverstone.Services.SipService;
import com.InternetBankingApplication.Silverstone.Util.BankingUtil;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class SipServiceImpl implements SipService {

    private final SipPlanRepository sipPlanRepository;
    private final SipContributionRepository sipContributionRepository;
    private final CustomerRepository customerRepository;
    private final AccountRepository accountRepository;
    private final MarketPriceService marketPriceService;
    private final AccountService accountService;

    @Override
    @Transactional
    public SipResponseDTO createSip(Long customerId, SipCreateRequestDTO request) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + customerId));

        Account sourceAccount = accountRepository.findById(request.getSourceAccountId())
                .orElseThrow(() -> new ResourceNotFoundException("Source account not found with ID: " + request.getSourceAccountId()));

        if (sourceAccount.getCustomer() == null || !sourceAccount.getCustomer().getCustomerId().equals(customerId)) {
            throw new IllegalArgumentException("Source account does not belong to this customer");
        }

        LocalDate startDate = request.getStartDate() != null ? request.getStartDate() : LocalDate.now().plusDays(1);

        SipPlan plan = new SipPlan();
        plan.setCustomer(customer);
        plan.setFundName(request.getFundName());
        plan.setSymbol(request.getSymbol().trim().toUpperCase());
        plan.setInvestmentType(request.getInvestmentType());
        plan.setAmount(request.getAmount());
        plan.setFrequency(request.getFrequency());
        plan.setTenureMonths(request.getTenureMonths());
        plan.setSourceAccountId(request.getSourceAccountId());
        plan.setNotes(request.getNotes());
        plan.setStartDate(startDate);
        plan.setNextExecutionDate(startDate);
        plan.setEndDate(calculateEndDate(startDate, request.getFrequency(), request.getTenureMonths()));
        plan.setStatus(SipStatus.ACTIVE);

        if (requiresManualReferencePrice(request.getInvestmentType()) && request.getReferencePrice() == null) {
            throw new IllegalArgumentException("Reference price is required for this investment type");
        }

        if (request.getReferencePrice() != null) {
            plan.setReferencePrice(request.getReferencePrice().setScale(2, RoundingMode.HALF_UP));
        }

        plan = sipPlanRepository.save(plan);
        return toDto(plan, getContributionDtos(plan.getSipId()));
    }

    @Override
    public List<SipResponseDTO> getSipsByCustomerId(Long customerId) {
        return sipPlanRepository.findByCustomer_CustomerIdOrderByCreatedAtDesc(customerId)
                .stream()
                .map(plan -> toDto(plan, getContributionDtos(plan.getSipId())))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public SipResponseDTO pauseSip(Long sipId) {
        SipPlan plan = sipPlanRepository.findById(sipId)
                .orElseThrow(() -> new ResourceNotFoundException("SIP not found with ID: " + sipId));

        plan.setStatus(SipStatus.PAUSED);
        sipPlanRepository.save(plan);

        return toDto(plan, getContributionDtos(plan.getSipId()));
    }

    @Override
    @Transactional
    public SipResponseDTO executeSip(Long sipId) {
        SipPlan plan = sipPlanRepository.findById(sipId)
                .orElseThrow(() -> new ResourceNotFoundException("SIP not found with ID: " + sipId));

        executeContribution(plan, true);

        return toDto(plan, getContributionDtos(plan.getSipId()));
    }

    @Transactional
    public void executeDueSip(Long sipId) {
        SipPlan plan = sipPlanRepository.findById(sipId)
                .orElseThrow(() -> new ResourceNotFoundException("SIP not found with ID: " + sipId));

        executeContribution(plan, false);
    }

    private void executeContribution(SipPlan plan, boolean force) {
        if (plan.getStatus() != SipStatus.ACTIVE) {
            return;
        }

        if (!force && plan.getNextExecutionDate() != null && plan.getNextExecutionDate().isAfter(LocalDate.now())) {
            return;
        }

        Account sourceAccount = accountRepository.findById(plan.getSourceAccountId())
                .orElseThrow(() -> new ResourceNotFoundException("Source account not found with ID: " + plan.getSourceAccountId()));

        if (sourceAccount.getStatus() != com.InternetBankingApplication.Silverstone.Enums.AccountStatus.ACTIVE) {
            throw new AccountNotActiveException("Source account is not active");
        }

        BigDecimal pricePerUnit = resolvePricePerUnit(plan);
        BigDecimal amount = plan.getAmount();
        BigDecimal units = amount.divide(pricePerUnit, 6, RoundingMode.HALF_UP);

        if (sourceAccount.getBalance().compareTo(amount) < 0) {
            SipContribution failed = new SipContribution();
            failed.setReferenceId(BankingUtil.generateReferenceId());
            failed.setSipPlan(plan);
            failed.setAmount(amount);
            failed.setUnitsPurchased(BigDecimal.ZERO);
            failed.setPricePerUnit(pricePerUnit);
            failed.setStatus(SipStatus.FAILED);
            failed.setRemarks("Insufficient funds in source account");
            sipContributionRepository.save(failed);

            plan.setStatus(SipStatus.ACTIVE);
            plan.setNextExecutionDate(LocalDate.now().plusDays(1));
            sipPlanRepository.save(plan);
            throw new InsufficientBalanceException("Insufficient funds for SIP execution");
        }

        sourceAccount.setBalance(sourceAccount.getBalance().subtract(amount));
        accountRepository.save(sourceAccount);

        SipContribution contribution = new SipContribution();
        contribution.setReferenceId(BankingUtil.generateReferenceId());
        contribution.setSipPlan(plan);
        contribution.setAmount(amount);
        contribution.setUnitsPurchased(units);
        contribution.setPricePerUnit(pricePerUnit);
        contribution.setStatus(SipStatus.ACTIVE);
        contribution.setRemarks("SIP contribution executed successfully");
        sipContributionRepository.save(contribution);

        // ── Record transaction in ledger ──────────────────────────────────────
        try {
            accountService.recordTransaction(sourceAccount.getAccountId(), amount, TransactionType.SIP,
                    "SIP contribution: " + plan.getFundName() + " [" + contribution.getReferenceId() + "]");
        } catch (Exception ignored) {}

        plan.setExecutedInstallments(plan.getExecutedInstallments() + 1);
        plan.setTotalContributed(plan.getTotalContributed().add(amount));

        if (plan.getExecutedInstallments() >= plan.getTenureMonths()) {
            plan.setStatus(SipStatus.COMPLETED);
            plan.setNextExecutionDate(null);
        } else {
            plan.setNextExecutionDate(nextExecutionDate(plan.getNextExecutionDate(), plan.getFrequency()));
        }

        sipPlanRepository.save(plan);
    }

    private List<SipContributionDTO> getContributionDtos(Long sipId) {
        return sipContributionRepository.findBySipPlan_SipIdOrderByContributionDateDesc(sipId)
                .stream()
                .map(c -> new SipContributionDTO(
                        c.getContributionId(),
                        c.getReferenceId(),
                        c.getAmount(),
                        c.getUnitsPurchased(),
                        c.getPricePerUnit(),
                        c.getContributionDate(),
                        c.getStatus(),
                        c.getRemarks()
                ))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<SipContributionDTO> getContributions(Long sipId) {
        return getContributionDtos(sipId);
    }

    private boolean requiresManualReferencePrice(InvestmentType type) {
        return type == InvestmentType.MUTUAL_FUNDS
                || type == InvestmentType.BONDS
                || type == InvestmentType.CRYPTOCURRENCY;
    }

    private BigDecimal resolvePricePerUnit(SipPlan plan) {
        if (plan.getInvestmentType() == InvestmentType.STOCKS || plan.getInvestmentType() == InvestmentType.ETF) {
            try {
                return marketPriceService.getLatestPrice(plan.getSymbol());
            } catch (Exception ex) {
                if (plan.getReferencePrice() != null && plan.getReferencePrice().compareTo(BigDecimal.ZERO) > 0) {
                    return plan.getReferencePrice();
                }
                throw new IllegalStateException("Live quote failed and no reference price is available");
            }
        }

        if (plan.getReferencePrice() != null && plan.getReferencePrice().compareTo(BigDecimal.ZERO) > 0) {
            return plan.getReferencePrice();
        }

        throw new IllegalStateException("Reference price is required for this SIP");
    }

    private LocalDate calculateEndDate(LocalDate startDate, SipFrequency frequency, Integer tenureMonths) {
        return switch (frequency) {
            case WEEKLY -> startDate.plusWeeks(tenureMonths * 4L);
            case MONTHLY -> startDate.plusMonths(tenureMonths);
            case QUARTERLY -> startDate.plusMonths(tenureMonths * 3L);
            case YEARLY -> startDate.plusYears(tenureMonths);
        };
    }

    private LocalDate nextExecutionDate(LocalDate current, SipFrequency frequency) {
        return switch (frequency) {
            case WEEKLY -> current.plusWeeks(1);
            case MONTHLY -> current.plusMonths(1);
            case QUARTERLY -> current.plusMonths(3);
            case YEARLY -> current.plusYears(1);
        };
    }

    private SipResponseDTO toDto(SipPlan plan, List<SipContributionDTO> contributions) {
        BigDecimal latestPrice = resolveLatestValue(plan);
        BigDecimal totalUnits = sipContributionRepository.findBySipPlan_SipIdOrderByContributionDateDesc(plan.getSipId())
                .stream()
                .map(SipContribution::getUnitsPurchased)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal currentValue = totalUnits.multiply(latestPrice).setScale(2, RoundingMode.HALF_UP);
        BigDecimal gainLoss = currentValue.subtract(plan.getTotalContributed()).setScale(2, RoundingMode.HALF_UP);

        return new SipResponseDTO(
                plan.getSipId(),
                plan.getCustomer().getCustomerId(),
                plan.getFundName(),
                plan.getSymbol(),
                plan.getInvestmentType(),
                plan.getAmount(),
                plan.getFrequency(),
                plan.getTenureMonths(),
                plan.getStatus(),
                plan.getStartDate(),
                plan.getNextExecutionDate(),
                plan.getEndDate(),
                plan.getExecutedInstallments(),
                plan.getTotalContributed(),
                plan.getReferencePrice(),
                plan.getSourceAccountId(),
                currentValue,
                gainLoss,
                plan.getNotes(),
                contributions
        );
    }

    private BigDecimal resolveLatestValue(SipPlan plan) {
        if (plan.getInvestmentType() == InvestmentType.STOCKS || plan.getInvestmentType() == InvestmentType.ETF) {
            try {
                return marketPriceService.getLatestPrice(plan.getSymbol());
            } catch (Exception ex) {
                return plan.getReferencePrice() != null && plan.getReferencePrice().compareTo(BigDecimal.ZERO) > 0
                        ? plan.getReferencePrice()
                        : BigDecimal.ZERO;
            }
        }

        return plan.getReferencePrice() != null ? plan.getReferencePrice() : BigDecimal.ZERO;
    }
}