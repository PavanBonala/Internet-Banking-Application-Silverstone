package com.InternetBankingApplication.Silverstone.ServiceImplementation;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.InternetBankingApplication.Silverstone.DTOs.BillPaymentRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.BillPaymentResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.BillerResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.ScheduledPaymentRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.ScheduledPaymentResponseDTO;
import com.InternetBankingApplication.Silverstone.Entities.Account;
import com.InternetBankingApplication.Silverstone.Entities.BillPayment;
import com.InternetBankingApplication.Silverstone.Entities.Biller;
import com.InternetBankingApplication.Silverstone.Entities.Customer;
import com.InternetBankingApplication.Silverstone.Entities.ScheduledPayment;
import com.InternetBankingApplication.Silverstone.Enums.AccountStatus;
import com.InternetBankingApplication.Silverstone.Enums.BillPaymentStatus;
import com.InternetBankingApplication.Silverstone.Enums.PaymentFrequency;
import com.InternetBankingApplication.Silverstone.Enums.ScheduledPaymentStatus;
import com.InternetBankingApplication.Silverstone.Exceptions.AccountNotActiveException;
import com.InternetBankingApplication.Silverstone.Exceptions.InsufficientBalanceException;
import com.InternetBankingApplication.Silverstone.Exceptions.ResourceNotFoundException;
import com.InternetBankingApplication.Silverstone.Enums.TransactionType;
import com.InternetBankingApplication.Silverstone.Repositories.AccountRepository;
import com.InternetBankingApplication.Silverstone.Repositories.BillPaymentRepository;
import com.InternetBankingApplication.Silverstone.Repositories.BillerRepository;
import com.InternetBankingApplication.Silverstone.Repositories.CustomerRepository;
import com.InternetBankingApplication.Silverstone.Repositories.ScheduledPaymentRepository;
import com.InternetBankingApplication.Silverstone.Services.AccountService;
import com.InternetBankingApplication.Silverstone.Services.BillPaymentService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class BillPaymentServiceImpl implements BillPaymentService {

    private final BillerRepository billerRepository;
    private final BillPaymentRepository billPaymentRepository;
    private final ScheduledPaymentRepository scheduledPaymentRepository;
    private final CustomerRepository customerRepository;
    private final AccountRepository accountRepository;
    private final AccountService accountService;

    @Override
    @Transactional(readOnly = true)
    public List<BillerResponseDTO> getBillers() {
        return billerRepository.findByActiveTrueOrderByNameAsc()
                .stream()
                .map(this::toBillerDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public BillerResponseDTO getBillerByCode(String code) {
        Biller biller = billerRepository.findByCodeAndActiveTrue(code)
                .orElseThrow(() -> new ResourceNotFoundException("Biller not found: " + code));
        return toBillerDto(biller);
    }

    @Override
    @Transactional
    public BillPaymentResponseDTO payBill(Long customerId, BillPaymentRequestDTO request) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + customerId));

        Account account = accountRepository.findById(request.getAccountId())
                .orElseThrow(() -> new ResourceNotFoundException("Account not found with ID: " + request.getAccountId()));

        if (account.getCustomer() == null || !account.getCustomer().getCustomerId().equals(customerId)) {
            throw new IllegalArgumentException("Account does not belong to this customer");
        }

        if (account.getStatus() != AccountStatus.ACTIVE) {
            throw new AccountNotActiveException("Account is not active");
        }

        Biller biller = billerRepository.findById(request.getBillerId())
                .orElseThrow(() -> new ResourceNotFoundException("Biller not found with ID: " + request.getBillerId()));

        validateConsumerNumber(biller, request.getConsumerNumber());

        BigDecimal amount = request.getAmount().setScale(2, RoundingMode.HALF_UP);

        if (account.getBalance().compareTo(amount) < 0) {
            throw new InsufficientBalanceException("Insufficient balance for bill payment");
        }

        account.setBalance(account.getBalance().subtract(amount));
        accountRepository.save(account);

        BillPayment payment = new BillPayment();
        payment.setReferenceNumber(generateReferenceNumber());
        payment.setCustomer(customer);
        payment.setAccount(account);
        payment.setBiller(biller);
        payment.setConsumerNumber(request.getConsumerNumber().trim());
        payment.setAmount(amount);
        payment.setStatus(BillPaymentStatus.SUCCESS);
        payment.setPaymentDate(LocalDateTime.now());
        payment.setNotes(request.getNotes());

        payment = billPaymentRepository.save(payment);

        // ── Record transaction in ledger ────────────────────────────────────────
        try {
            accountService.recordTransaction(account.getAccountId(), amount, TransactionType.BILL_PAYMENT,
                    "Bill payment: " + biller.getName() + " [" + payment.getReferenceNumber() + "]");
        } catch (Exception ignored) {}

        return toBillPaymentDto(payment);
    }

    @Override
    @Transactional
    public ScheduledPaymentResponseDTO createScheduledPayment(Long customerId, ScheduledPaymentRequestDTO request) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + customerId));

        Account account = accountRepository.findById(request.getAccountId())
                .orElseThrow(() -> new ResourceNotFoundException("Account not found with ID: " + request.getAccountId()));

        if (account.getCustomer() == null || !account.getCustomer().getCustomerId().equals(customerId)) {
            throw new IllegalArgumentException("Account does not belong to this customer");
        }

        if (account.getStatus() != AccountStatus.ACTIVE) {
            throw new AccountNotActiveException("Account is not active");
        }

        Biller biller = billerRepository.findById(request.getBillerId())
                .orElseThrow(() -> new ResourceNotFoundException("Biller not found with ID: " + request.getBillerId()));

        validateConsumerNumber(biller, request.getConsumerNumber());

        ScheduledPayment scheduled = new ScheduledPayment();
        scheduled.setCustomer(customer);
        scheduled.setAccount(account);
        scheduled.setBiller(biller);
        scheduled.setConsumerNumber(request.getConsumerNumber().trim());
        scheduled.setAmount(request.getAmount().setScale(2, RoundingMode.HALF_UP));
        scheduled.setFrequency(request.getFrequency());
        scheduled.setStartDate(request.getStartDate());
        scheduled.setEndDate(request.getEndDate());
        scheduled.setNextExecutionDate(request.getStartDate());
        scheduled.setStatus(ScheduledPaymentStatus.ACTIVE);
        scheduled.setAutoPay(request.isAutoPay());
        scheduled.setReminderDaysBefore(request.getReminderDaysBefore() == null ? 2 : request.getReminderDaysBefore());
        scheduled.setNotes(request.getNotes());

        scheduled = scheduledPaymentRepository.save(scheduled);
        return toScheduledDto(scheduled);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ScheduledPaymentResponseDTO> getScheduledPayments(Long customerId) {
        return scheduledPaymentRepository.findByCustomer_CustomerIdOrderByNextExecutionDateAsc(customerId)
                .stream()
                .map(this::toScheduledDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<ScheduledPaymentResponseDTO> getDueSoonScheduledPayments(Long customerId) {
        LocalDate dueCutoff = LocalDate.now().plusDays(2);
        return scheduledPaymentRepository.findByCustomer_CustomerIdOrderByNextExecutionDateAsc(customerId)
                .stream()
                .filter(sp -> sp.getStatus() == ScheduledPaymentStatus.ACTIVE)
                .filter(sp -> sp.getNextExecutionDate() != null && !sp.getNextExecutionDate().isAfter(dueCutoff))
                .map(this::toScheduledDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ScheduledPaymentResponseDTO cancelScheduledPayment(Long scheduledPaymentId) {
        ScheduledPayment scheduled = scheduledPaymentRepository.findById(scheduledPaymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Scheduled payment not found with ID: " + scheduledPaymentId));
        scheduled.setStatus(ScheduledPaymentStatus.CANCELLED);
        scheduled = scheduledPaymentRepository.save(scheduled);
        return toScheduledDto(scheduled);
    }

    @Override
    @Transactional
    public ScheduledPaymentResponseDTO pauseScheduledPayment(Long scheduledPaymentId) {
        ScheduledPayment scheduled = scheduledPaymentRepository.findById(scheduledPaymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Scheduled payment not found with ID: " + scheduledPaymentId));
        if (scheduled.getStatus() == ScheduledPaymentStatus.CANCELLED) {
            throw new IllegalStateException("Cancelled scheduled payments cannot be paused");
        }
        scheduled.setStatus(ScheduledPaymentStatus.PAUSED);
        scheduled = scheduledPaymentRepository.save(scheduled);
        return toScheduledDto(scheduled);
    }

    @Override
    @Transactional
    public ScheduledPaymentResponseDTO resumeScheduledPayment(Long scheduledPaymentId) {
        ScheduledPayment scheduled = scheduledPaymentRepository.findById(scheduledPaymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Scheduled payment not found with ID: " + scheduledPaymentId));
        if (scheduled.getStatus() == ScheduledPaymentStatus.CANCELLED) {
            throw new IllegalStateException("Cancelled scheduled payments cannot be resumed");
        }
        scheduled.setStatus(ScheduledPaymentStatus.ACTIVE);
        scheduled = scheduledPaymentRepository.save(scheduled);
        return toScheduledDto(scheduled);
    }

    @Override
    @Transactional(readOnly = true)
    public List<BillPaymentResponseDTO> getPaymentHistory(Long customerId) {
        return billPaymentRepository.findByCustomer_CustomerIdOrderByPaymentDateDesc(customerId)
                .stream()
                .map(this::toBillPaymentDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void runDueScheduledPayments() {
        List<ScheduledPayment> duePayments = scheduledPaymentRepository
                .findByStatusAndAutoPayTrueAndNextExecutionDateLessThanEqual(ScheduledPaymentStatus.ACTIVE, LocalDate.now());

        for (ScheduledPayment scheduled : duePayments) {
            try {
                processScheduledPayment(scheduled);
            } catch (Exception ignored) {
                // Keep the scheduler resilient. Failed items stay active for the next run.
            }
        }
    }

    private void processScheduledPayment(ScheduledPayment scheduled) {
        if (scheduled.getEndDate() != null && scheduled.getNextExecutionDate().isAfter(scheduled.getEndDate())) {
            scheduled.setStatus(ScheduledPaymentStatus.COMPLETED);
            scheduledPaymentRepository.save(scheduled);
            return;
        }

        BillPayment payment = executeBillPayment(
                scheduled.getCustomer(),
                scheduled.getAccount(),
                scheduled.getBiller(),
                scheduled.getConsumerNumber(),
                scheduled.getAmount(),
                scheduled
        );

        scheduled.setLastExecutionAt(LocalDateTime.now());
        scheduled.setLastReferenceNumber(payment.getReferenceNumber());

        LocalDate nextDate = advanceDate(scheduled.getNextExecutionDate(), scheduled.getFrequency());
        if (nextDate == null || (scheduled.getEndDate() != null && nextDate.isAfter(scheduled.getEndDate()))) {
            scheduled.setStatus(ScheduledPaymentStatus.COMPLETED);
        } else {
            scheduled.setNextExecutionDate(nextDate);
        }

        scheduledPaymentRepository.save(scheduled);
    }

    private BillPayment executeBillPayment(Customer customer, Account account, Biller biller, String consumerNumber, BigDecimal amount, ScheduledPayment scheduledPayment) {
        validateConsumerNumber(biller, consumerNumber);

        if (account.getStatus() != AccountStatus.ACTIVE) {
            throw new AccountNotActiveException("Account is not active");
        }

        if (account.getBalance().compareTo(amount) < 0) {
            throw new InsufficientBalanceException("Insufficient balance for scheduled bill payment");
        }

        account.setBalance(account.getBalance().subtract(amount));
        accountRepository.save(account);

        BillPayment payment = new BillPayment();
        payment.setReferenceNumber(generateReferenceNumber());
        payment.setCustomer(customer);
        payment.setAccount(account);
        payment.setBiller(biller);
        payment.setScheduledPayment(scheduledPayment);
        payment.setConsumerNumber(consumerNumber);
        payment.setAmount(amount.setScale(2, RoundingMode.HALF_UP));
        payment.setStatus(BillPaymentStatus.SUCCESS);
        payment.setPaymentDate(LocalDateTime.now());

        return billPaymentRepository.save(payment);
    }

    private LocalDate advanceDate(LocalDate date, PaymentFrequency frequency) {
        return switch (frequency) {
            case ONE_TIME -> null;
            case DAILY -> date.plusDays(1);
            case WEEKLY -> date.plusWeeks(1);
            case MONTHLY -> date.plusMonths(1);
            case QUARTERLY -> date.plusMonths(3);
            case YEARLY -> date.plusYears(1);
        };
    }

    private void validateConsumerNumber(Biller biller, String consumerNumber) {
        String regex = biller.getValidationRegex();
        if (regex != null && !regex.isBlank() && consumerNumber != null && !consumerNumber.matches(regex)) {
            throw new IllegalArgumentException("Consumer number does not match biller format");
        }
    }

    private String generateReferenceNumber() {
        return "PRN-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();
    }

    private BillerResponseDTO toBillerDto(Biller biller) {
        return new BillerResponseDTO(
                biller.getBillerId(),
                biller.getCode(),
                biller.getName(),
                biller.getCategory(),
                biller.getInputLabel(),
                biller.getValidationRegex(),
                biller.isActive(),
                biller.getDescription()
        );
    }

    private BillPaymentResponseDTO toBillPaymentDto(BillPayment payment) {
        return new BillPaymentResponseDTO(
                payment.getPaymentId(),
                payment.getReferenceNumber(),
                payment.getCustomer().getCustomerId(),
                payment.getAccount().getAccountId(),
                payment.getAccount().getAccountNumber(),
                payment.getBiller().getBillerId(),
                payment.getBiller().getName(),
                payment.getBiller().getCategory().name(),
                payment.getConsumerNumber(),
                payment.getAmount(),
                payment.getStatus(),
                payment.getPaymentDate(),
                payment.getNotes(),
                payment.getScheduledPayment() == null ? null : payment.getScheduledPayment().getScheduledPaymentId()
        );
    }

    private ScheduledPaymentResponseDTO toScheduledDto(ScheduledPayment scheduled) {
        return new ScheduledPaymentResponseDTO(
                scheduled.getScheduledPaymentId(),
                scheduled.getCustomer().getCustomerId(),
                scheduled.getAccount().getAccountId(),
                scheduled.getAccount().getAccountNumber(),
                scheduled.getBiller().getBillerId(),
                scheduled.getBiller().getName(),
                scheduled.getBiller().getCategory().name(),
                scheduled.getConsumerNumber(),
                scheduled.getAmount(),
                scheduled.getFrequency(),
                scheduled.getStartDate(),
                scheduled.getEndDate(),
                scheduled.getNextExecutionDate(),
                scheduled.getStatus(),
                scheduled.isAutoPay(),
                scheduled.getReminderDaysBefore(),
                scheduled.getLastExecutionAt(),
                scheduled.getLastReferenceNumber(),
                scheduled.getNotes()
        );
    }
}