package com.InternetBankingApplication.Silverstone.Config;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.InternetBankingApplication.Silverstone.Entities.AdminLedgerEvent;
import com.InternetBankingApplication.Silverstone.Entities.FraudAlert;
import com.InternetBankingApplication.Silverstone.Repositories.AdminLedgerEventRepository;
import com.InternetBankingApplication.Silverstone.Repositories.FraudAlertRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class AdminDemoDataInitializer implements CommandLineRunner {

    private final AdminLedgerEventRepository adminLedgerEventRepository;
    private final FraudAlertRepository fraudAlertRepository;

    @Override
    public void run(String... args) {
        if (adminLedgerEventRepository.count() == 0) {
            adminLedgerEventRepository.saveAll(List.of(
                    event("ACCOUNT_OPEN", "ACCOUNTS", "INFO", BigDecimal.ZERO, 6L, "Demo Customer", "SB-100001", "SUCCESS", "New account opened for retail customer"),
                    event("DEPOSIT", "ACCOUNTS", "CREDIT", new BigDecimal("25000.00"), 6L, "Demo Customer", "SB-100001", "SUCCESS", "Cash deposit posted"),
                    event("TRANSFER", "ACCOUNTS", "DEBIT", new BigDecimal("5000.00"), 6L, "Demo Customer", "SB-100001", "SUCCESS", "Internal transfer to linked account"),
                    event("BILL_PAYMENT", "PAYMENTS", "DEBIT", new BigDecimal("1200.00"), 6L, "Demo Customer", "SB-100001", "SUCCESS", "Monthly utility autopay"),
                    event("TRAVEL_BOOKING", "TRAVEL", "DEBIT", new BigDecimal("85000.00"), 6L, "Demo Customer", "SB-100001", "SUCCESS", "Premium travel booking confirmed"),
                    event("REWARD_REDEMPTION", "REWARDS", "INFO", new BigDecimal("0.00"), 6L, "Demo Customer", "-", "SUCCESS", "Cashback redemption completed"),
                    event("FD_BOOKING", "FIXED_DEPOSITS", "DEBIT", new BigDecimal("100000.00"), 6L, "Demo Customer", "SB-100001", "SUCCESS", "Fixed deposit booked")
            ));
        }

        if (fraudAlertRepository.count() == 0) {
            fraudAlertRepository.saveAll(List.of(
                    alert("VEL-001", "CARD_SPEND_SPIKE", "HIGH", "OPEN", "Unexpected high-value spend detected on a premium account", 6L, "Demo Customer", "SB-100001", "CARDS", "SYSTEM_RISK_ENGINE", 92.5, "Auto-generated mock alert", "Multiple high-value card-like events within short window"),
                    alert("VEL-002", "ACCOUNT_REVIEW", "MEDIUM", "INVESTIGATING", "Enhanced due diligence recommended for high-balance account", 6L, "Demo Customer", "SB-100001", "ACCOUNTS", "SYSTEM_RISK_ENGINE", 68.4, "Auto-generated mock alert", "Balance threshold crossed"),
                    alert("VEL-003", "BILLPAY_REVIEW", "LOW", "OPEN", "Recurring bill payment pattern observed", 6L, "Demo Customer", "SB-100001", "PAYMENTS", "SYSTEM_RISK_ENGINE", 31.2, "Auto-generated mock alert", "Autopay history appears stable")
            ));
        }
    }

    private AdminLedgerEvent event(
            String eventType,
            String sourceModule,
            String direction,
            BigDecimal amount,
            Long customerId,
            String customerName,
            String accountNumber,
            String status,
            String description) {

        AdminLedgerEvent event = new AdminLedgerEvent();
        event.setReferenceNumber("ADM-" + UUID.randomUUID().toString().replace("-", "").substring(0, 10).toUpperCase());
        event.setEventType(eventType);
        event.setSourceModule(sourceModule);
        event.setDirection(direction);
        event.setAmount(amount);
        event.setCustomerId(customerId);
        event.setCustomerName(customerName);
        event.setAccountNumber(accountNumber);
        event.setStatus(status);
        event.setDescription(description);
        event.setEventAt(LocalDateTime.now().minusMinutes((long) (Math.random() * 1000)));
        return event;
    }

    private FraudAlert alert(
            String referenceKey,
            String alertType,
            String severity,
            String status,
            String summary,
            Long customerId,
            String customerName,
            String accountNumber,
            String moduleName,
            String source,
            Double riskScore,
            String notes,
            String detail) {

        FraudAlert alert = new FraudAlert();
        alert.setReferenceKey(referenceKey);
        alert.setAlertType(alertType);
        alert.setSeverity(severity);
        alert.setStatus(status);
        alert.setSummary(summary);
        alert.setCustomerId(customerId);
        alert.setCustomerName(customerName);
        alert.setAccountNumber(accountNumber);
        alert.setModuleName(moduleName);
        alert.setSource(source);
        alert.setRiskScore(riskScore);
        alert.setNotes(notes + " | " + detail);
        alert.setCreatedAt(LocalDateTime.now().minusHours((long) (Math.random() * 72)));
        return alert;
    }
}