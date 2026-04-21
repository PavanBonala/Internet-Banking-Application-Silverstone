package com.InternetBankingApplication.Silverstone.ServiceImplementation;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.InternetBankingApplication.Silverstone.DTOs.AdminAccountActionResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminAccountResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminAuditLogResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminCustomerResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminFraudAlertDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminModuleStatusDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminOverviewDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminTransactionDTO;
import com.InternetBankingApplication.Silverstone.Entities.Account;
import com.InternetBankingApplication.Silverstone.Entities.AdminAuditLog;
import com.InternetBankingApplication.Silverstone.Entities.AdminLedgerEvent;
import com.InternetBankingApplication.Silverstone.Entities.Customer;
import com.InternetBankingApplication.Silverstone.Entities.FraudAlert;
import com.InternetBankingApplication.Silverstone.Enums.AccountStatus;
import com.InternetBankingApplication.Silverstone.Repositories.AccountRepository;
import com.InternetBankingApplication.Silverstone.Repositories.AdminAuditLogRepository;
import com.InternetBankingApplication.Silverstone.Repositories.AdminLedgerEventRepository;
import com.InternetBankingApplication.Silverstone.Repositories.CustomerRepository;
import com.InternetBankingApplication.Silverstone.Repositories.FraudAlertRepository;
import com.InternetBankingApplication.Silverstone.Services.AdminService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private final CustomerRepository customerRepository;
    private final AccountRepository accountRepository;
    private final FraudAlertRepository fraudAlertRepository;
    private final AdminLedgerEventRepository adminLedgerEventRepository;
    private final AdminAuditLogRepository adminAuditLogRepository;

    @Override
    @Transactional(readOnly = true)
    public AdminOverviewDTO getOverview() {
        List<Account> accounts = accountRepository.findAll();
        List<Customer> customers = customerRepository.findAll();
        List<FraudAlert> alerts = fraudAlertRepository.findAll();
        List<AdminLedgerEvent> events = adminLedgerEventRepository.findAll();
        List<AdminAuditLog> auditLogs = adminAuditLogRepository.findAll();

        long activeAccounts = accounts.stream().filter(a -> a.getStatus() == AccountStatus.ACTIVE).count();
        long suspendedAccounts = accounts.stream().filter(a -> a.getStatus() == AccountStatus.SUSPENDED).count();
        long inactiveAccounts = accounts.stream().filter(a -> a.getStatus() == AccountStatus.INACTIVE).count();
        long closedAccounts = accounts.stream().filter(a -> a.getStatus() == AccountStatus.CLOSED).count();
        long pendingAccounts = accounts.stream().filter(a -> a.getStatus() == AccountStatus.PENDING).count();
        long openAlerts = alerts.stream().filter(a -> "OPEN".equalsIgnoreCase(a.getStatus()) || "INVESTIGATING".equalsIgnoreCase(a.getStatus())).count();

        return new AdminOverviewDTO(
                "Silverstone Bank",
                (long) customers.size(),
                (long) accounts.size(),
                activeAccounts,
                suspendedAccounts,
                inactiveAccounts,
                closedAccounts,
                (long) alerts.size(),
                openAlerts,
                (long) events.size(),
                (long) auditLogs.size(),
                pendingAccounts,
                12L,
                13L
        );
    }

    @Override
    @Transactional(readOnly = true)
    public List<AdminCustomerResponseDTO> getCustomers() {
        List<Account> accounts = accountRepository.findAll();

        return customerRepository.findAll().stream()
                .sorted(Comparator.comparing(Customer::getCustomerId))
                .map(customer -> {
                    List<Account> customerAccounts = accounts.stream()
                            .filter(a -> a.getCustomer() != null && a.getCustomer().getCustomerId().equals(customer.getCustomerId()))
                            .collect(Collectors.toList());

                    return new AdminCustomerResponseDTO(
                            customer.getCustomerId(),
                            customer.getCustomerName(),
                            customer.getEmailId(),
                            customer.getPhoneNo(),
                            customer.getUser().getUserId(),
                            customerAccounts.size(),
                            (int) customerAccounts.stream().filter(a -> a.getStatus() == AccountStatus.ACTIVE).count(),
                            customerAccounts.stream()
                                    .map(Account::getAccountNumber)
                                    .collect(Collectors.toList())
                    );
                })
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public AdminCustomerResponseDTO getCustomer(Long customerId) {
        List<Account> accounts = accountRepository.findAll();

        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new IllegalArgumentException("Customer not found with ID: " + customerId));

        List<Account> customerAccounts = accounts.stream()
                .filter(a -> a.getCustomer() != null && a.getCustomer().getCustomerId().equals(customerId))
                .collect(Collectors.toList());

        return new AdminCustomerResponseDTO(
                customer.getCustomerId(),
                customer.getCustomerName(),
                customer.getEmailId(),
                customer.getPhoneNo(),
                customer.getUser().getUserId(),
                customerAccounts.size(),
                (int) customerAccounts.stream().filter(a -> a.getStatus() == AccountStatus.ACTIVE).count(),
                customerAccounts.stream().map(Account::getAccountNumber).collect(Collectors.toList())
        );
    }

    @Override
    @Transactional(readOnly = true)
    public List<AdminAccountResponseDTO> getAccounts() {
        return accountRepository.findAll().stream()
                .sorted(Comparator.comparing(Account::getCreatedDate).reversed())
                .map(this::toAccountDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public AdminAccountActionResponseDTO approveAccount(String accountNumber, String adminUserId) {
        return changeAccountStatus(accountNumber, AccountStatus.ACTIVE, "APPROVE", adminUserId, "Account approved by admin");
    }

    @Override
    @Transactional
    public AdminAccountActionResponseDTO rejectAccount(String accountNumber, String adminUserId) {
        return changeAccountStatus(accountNumber, AccountStatus.INACTIVE, "REJECT", adminUserId, "Account rejected by admin");
    }

    @Override
    @Transactional
    public AdminAccountActionResponseDTO suspendAccount(String accountNumber, String adminUserId) {
        return changeAccountStatus(accountNumber, AccountStatus.SUSPENDED, "SUSPEND", adminUserId, "Account suspended by admin");
    }

    @Override
    @Transactional(readOnly = true)
    public List<AdminTransactionDTO> getTransactions() {
        return adminLedgerEventRepository.findByOrderByEventAtDesc().stream()
                .map(event -> new AdminTransactionDTO(
                        event.getAdminLedgerEventId(),
                        event.getReferenceNumber(),
                        event.getEventType(),
                        event.getSourceModule(),
                        event.getDirection(),
                        event.getAmount(),
                        event.getCustomerId(),
                        event.getCustomerName(),
                        event.getAccountNumber(),
                        event.getStatus(),
                        event.getDescription(),
                        event.getEventAt()
                ))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<AdminFraudAlertDTO> getFraudAlerts() {
        return fraudAlertRepository.findByOrderByCreatedAtDesc().stream()
                .map(this::toFraudAlertDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public AdminFraudAlertDTO resolveFraudAlert(Long fraudAlertId, String adminUserId, String notes) {
        FraudAlert alert = fraudAlertRepository.findById(fraudAlertId)
                .orElseThrow(() -> new IllegalArgumentException("Fraud alert not found with ID: " + fraudAlertId));

        alert.setStatus("RESOLVED");
        alert.setResolvedBy(adminUserId);
        alert.setResolvedAt(LocalDateTime.now());
        if (notes != null && !notes.isBlank()) {
            alert.setNotes(notes);
        }
        alert = fraudAlertRepository.save(alert);

        logAdminAction(adminUserId, "RESOLVE_FRAUD_ALERT", "FRAUD_ALERT", String.valueOf(fraudAlertId), "Resolved fraud alert " + alert.getReferenceKey());

        AdminLedgerEvent event = new AdminLedgerEvent();
        event.setReferenceNumber("ADM-FRAUD-" + UUID.randomUUID().toString().replace("-", "").substring(0, 10).toUpperCase());
        event.setEventType("FRAUD_ALERT_RESOLVED");
        event.setSourceModule("ADMIN");
        event.setDirection("INFO");
        event.setAmount(BigDecimal.ZERO);
        event.setCustomerId(alert.getCustomerId());
        event.setCustomerName(alert.getCustomerName());
        event.setAccountNumber(alert.getAccountNumber());
        event.setStatus("SUCCESS");
        event.setDescription("Fraud alert resolved: " + alert.getSummary());
        event.setEventAt(LocalDateTime.now());
        adminLedgerEventRepository.save(event);

        return toFraudAlertDto(alert);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AdminModuleStatusDTO> getModuleStatus() {
        LocalDateTime now = LocalDateTime.now();

        return List.of(
                new AdminModuleStatusDTO("Authentication", "HEALTHY", "Login, OTP, and role-based access are active", now),
                new AdminModuleStatusDTO("Accounts", "HEALTHY", "Deposit, withdrawal, transfer, and account lookup are active", now),
                new AdminModuleStatusDTO("Beneficiaries", "HEALTHY", "Saved payees are available", now),
                new AdminModuleStatusDTO("Nominees", "HEALTHY", "Nominee registration and maintenance are active", now),
                new AdminModuleStatusDTO("Loans", "HEALTHY", "Loan catalog, application, repayment, and credit profile are active", now),
                new AdminModuleStatusDTO("Investments", "HEALTHY", "Quote lookup, buy, sell, portfolio are active", now),
                new AdminModuleStatusDTO("SIP", "HEALTHY", "SIP create, pause, and execution are active", now),
                new AdminModuleStatusDTO("Fixed Deposits", "HEALTHY", "FD create, view, and withdrawal are active", now),
                new AdminModuleStatusDTO("Cards", "HEALTHY", "Card catalog, applications, activation, blocking are active", now),
                new AdminModuleStatusDTO("Insurance", "HEALTHY", "Products, purchase, claims, and risk scoring are active", now),
                new AdminModuleStatusDTO("Bills & Payments", "HEALTHY", "Biller catalog, pay-now, scheduled autopay are active", now),
                new AdminModuleStatusDTO("Travel", "HEALTHY", "Offers, booking, and cancellation are active", now),
                new AdminModuleStatusDTO("Rewards", "HEALTHY", "Ledger, catalog, and redemption are active", now),
                new AdminModuleStatusDTO("Admin", "HEALTHY", "Dashboard, alerts, and operational controls are active", now)
        );
    }

    @Override
    @Transactional(readOnly = true)
    public List<AdminAuditLogResponseDTO> getAuditLogs() {
        return adminAuditLogRepository.findByOrderByActionAtDesc().stream()
                .map(log -> new AdminAuditLogResponseDTO(
                        log.getAuditLogId(),
                        log.getAdminUserId(),
                        log.getAction(),
                        log.getTargetType(),
                        log.getTargetValue(),
                        log.getDetails(),
                        log.getActionAt()
                ))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void runFraudScan() {
        List<Account> accounts = accountRepository.findAll();

        for (Account account : accounts) {
            String referenceKey = "ACCOUNT-" + account.getAccountNumber();

            double riskScore = 0.0;
            String severity = "LOW";
            String status = "OPEN";
            String alertType = "DAILY_ACCOUNT_REVIEW";
            String summary = "Routine account review completed";

            if (account.getStatus() == AccountStatus.SUSPENDED) {
                riskScore = 89.0;
                severity = "HIGH";
                summary = "Suspended account requires manual review";
                status = "INVESTIGATING";
            } else if (account.getStatus() == AccountStatus.INACTIVE) {
                riskScore = 72.0;
                severity = "MEDIUM";
                summary = "Inactive account review recommended";
            } else if (account.getBalance() != null && account.getBalance().doubleValue() > 5_000_000d) {
                riskScore = 64.0;
                severity = "MEDIUM";
                summary = "High-value relationship flagged for enhanced due diligence";
            }

            FraudAlert alert = fraudAlertRepository.findByReferenceKey(referenceKey)
                    .orElseGet(FraudAlert::new);

            alert.setReferenceKey(referenceKey);
            alert.setAlertType(alertType);
            alert.setSeverity(severity);
            alert.setStatus(status);
            alert.setSummary(summary);
            alert.setCustomerId(account.getCustomer() != null ? account.getCustomer().getCustomerId() : null);
            alert.setCustomerName(account.getCustomer() != null ? account.getCustomer().getCustomerName() : null);
            alert.setAccountNumber(account.getAccountNumber());
            alert.setModuleName("ACCOUNTS");
            alert.setSource("SYSTEM_RISK_ENGINE");
            alert.setRiskScore(riskScore);
            alert.setNotes("Auto-generated from scheduled risk scan");
            fraudAlertRepository.save(alert);
        }

        logAdminAction("SYSTEM", "RUN_FRAUD_SCAN", "SYSTEM", "DAILY_SCAN", "Fraud scan executed for " + accounts.size() + " account(s)");
    }

    private AdminAccountActionResponseDTO changeAccountStatus(
            String accountNumber,
            AccountStatus newStatus,
            String action,
            String adminUserId,
            String comment) {

        Account account = accountRepository.findAll().stream()
                .filter(a -> a.getAccountNumber() != null && a.getAccountNumber().equals(accountNumber))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Account not found with number: " + accountNumber));

        String previousStatus = account.getStatus() != null ? account.getStatus().name() : "UNKNOWN";
        account.setStatus(newStatus);
        accountRepository.save(account);

        logAdminAction(adminUserId, action, "ACCOUNT", accountNumber, comment);

        AdminLedgerEvent event = new AdminLedgerEvent();
        event.setReferenceNumber("ADM-ACC-" + UUID.randomUUID().toString().replace("-", "").substring(0, 10).toUpperCase());
        event.setEventType("ACCOUNT_" + action);
        event.setSourceModule("ADMIN");
        event.setDirection("INFO");
        event.setAmount(BigDecimal.ZERO);
        event.setCustomerId(account.getCustomer() != null ? account.getCustomer().getCustomerId() : null);
        event.setCustomerName(account.getCustomer() != null ? account.getCustomer().getCustomerName() : null);
        event.setAccountNumber(account.getAccountNumber());
        event.setStatus("SUCCESS");
        event.setDescription(comment);
        event.setEventAt(LocalDateTime.now());
        adminLedgerEventRepository.save(event);

        return new AdminAccountActionResponseDTO(
                account.getAccountNumber(),
                previousStatus,
                account.getStatus().name(),
                action,
                comment,
                LocalDateTime.now()
        );
    }

    private void logAdminAction(String adminUserId, String action, String targetType, String targetValue, String details) {
        AdminAuditLog log = new AdminAuditLog();
        log.setAdminUserId(adminUserId);
        log.setAction(action);
        log.setTargetType(targetType);
        log.setTargetValue(targetValue);
        log.setDetails(details);
        log.setActionAt(LocalDateTime.now());
        adminAuditLogRepository.save(log);
    }

    private AdminAccountResponseDTO toAccountDto(Account account) {
        return new AdminAccountResponseDTO(
                account.getAccountId(),
                account.getAccountNumber(),
                account.getCustomer() != null ? account.getCustomer().getCustomerId() : null,
                account.getCustomer() != null ? account.getCustomer().getCustomerName() : null,
                account.getAccountType() != null ? account.getAccountType().name() : null,
                account.getStatus() != null ? account.getStatus().name() : null,
                account.getBalance(),
                account.getLocationType() != null ? account.getLocationType().name() : null,
                account.getCreatedDate()
        );
    }

    private AdminFraudAlertDTO toFraudAlertDto(FraudAlert alert) {
        return new AdminFraudAlertDTO(
                alert.getFraudAlertId(),
                alert.getReferenceKey(),
                alert.getAlertType(),
                alert.getSeverity(),
                alert.getStatus(),
                alert.getSummary(),
                alert.getCustomerId(),
                alert.getCustomerName(),
                alert.getAccountNumber(),
                alert.getModuleName(),
                alert.getSource(),
                alert.getRiskScore(),
                alert.getResolvedBy(),
                alert.getResolvedAt(),
                alert.getCreatedAt(),
                alert.getNotes()
        );
    }
}