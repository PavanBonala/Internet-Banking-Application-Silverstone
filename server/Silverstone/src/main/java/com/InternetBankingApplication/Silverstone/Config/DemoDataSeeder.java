package com.InternetBankingApplication.Silverstone.Config;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.InternetBankingApplication.Silverstone.Entities.Account;
import com.InternetBankingApplication.Silverstone.Entities.Customer;
import com.InternetBankingApplication.Silverstone.Entities.User;
import com.InternetBankingApplication.Silverstone.Enums.AccountLocationType;
import com.InternetBankingApplication.Silverstone.Enums.AccountStatus;
import com.InternetBankingApplication.Silverstone.Enums.AccountType;
import com.InternetBankingApplication.Silverstone.Enums.Gender;
import com.InternetBankingApplication.Silverstone.Repositories.AccountRepository;
import com.InternetBankingApplication.Silverstone.Repositories.CustomerRepository;
import com.InternetBankingApplication.Silverstone.Repositories.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * DemoDataSeeder — runs on startup to create demo customer users and accounts.
 *
 * Domestic demo users (password: demo123):
 *   USER 1 — Arjun Mehta       (urban savings + current account, India)
 *   USER 2 — Priya Sharma      (semi-urban savings account, India)
 *   USER 3 — Vikram Patel      (metro savings account, India)
 *
 * International / NRI demo users (password: demo123):
 *   USER 4 — Ethan Clarke      (UK-based NRI, savings account)
 *   USER 5 — Sofia Reyes       (USA-based NRI, savings + current accounts)
 *   USER 6 — Liang Wei         (Singapore-based NRI, metro savings account)
 *
 * All userIds are printed to the server console at startup so you can log in.
 * These records are created ONLY when the users table is empty.
 */
@Component
@Order(10)
@RequiredArgsConstructor
@Slf4j
public class DemoDataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("[DemoDataSeeder] Database already has users — skipping demo seed.");
            return;
        }

        log.info("[DemoDataSeeder] Seeding demo users and accounts...");

        // ── Domestic Customer 1: Arjun Mehta (India) ────────────────────────
        User user1 = createUser("demo123", "USER");
        Customer customer1 = createCustomer(user1, "Arjun Mehta", "arjun.mehta@demo.bank",
                "9876543210", 32, Gender.MALE, "Indian", "India",
                "12 MG Road", "Bengaluru", "Karnataka", "560001");
        Account savings1 = createAccount(customer1, "SB-DEMO-001", AccountType.SAVINGS,
                new BigDecimal("150000.00"), AccountLocationType.URBAN);
        Account current1 = createAccount(customer1, "CA-DEMO-001", AccountType.CURRENT,
                new BigDecimal("75000.00"), AccountLocationType.URBAN);
        log.info("[DemoDataSeeder] ✔ Arjun Mehta   | userId={} | savings={} | current={}",
                user1.getUserId(), savings1.getAccountNumber(), current1.getAccountNumber());

        // ── Domestic Customer 2: Priya Sharma (India) ───────────────────────
        User user2 = createUser("demo123", "USER");
        Customer customer2 = createCustomer(user2, "Priya Sharma", "priya.sharma@demo.bank",
                "9123456780", 28, Gender.FEMALE, "Indian", "India",
                "45 Lal Bahadur Nagar", "Hyderabad", "Telangana", "500076");
        Account savings2 = createAccount(customer2, "SB-DEMO-002", AccountType.SAVINGS,
                new BigDecimal("80000.00"), AccountLocationType.SEMI_URBAN);
        log.info("[DemoDataSeeder] ✔ Priya Sharma  | userId={} | savings={}",
                user2.getUserId(), savings2.getAccountNumber());

        // ── Domestic Customer 3: Vikram Patel (India) ───────────────────────
        User user3 = createUser("demo123", "USER");
        Customer customer3 = createCustomer(user3, "Vikram Patel", "vikram.patel@demo.bank",
                "9988776655", 45, Gender.MALE, "Indian", "India",
                "7 Nariman Point", "Mumbai", "Maharashtra", "400021");
        Account savings3 = createAccount(customer3, "SB-DEMO-003", AccountType.SAVINGS,
                new BigDecimal("500000.00"), AccountLocationType.METRO);
        Account current3 = createAccount(customer3, "CA-DEMO-003", AccountType.CURRENT,
                new BigDecimal("200000.00"), AccountLocationType.METRO);
        log.info("[DemoDataSeeder] ✔ Vikram Patel  | userId={} | savings={} | current={}",
                user3.getUserId(), savings3.getAccountNumber(), current3.getAccountNumber());

        // ── International NRI Customer 4: Ethan Clarke (UK) ─────────────────
        User user4 = createUser("demo123", "USER");
        Customer customer4 = createCustomer(user4, "Ethan Clarke", "ethan.clarke@demo.bank",
                "+447700900001", 36, Gender.MALE, "British", "United Kingdom",
                "22 Baker Street", "London", "England", "W1U 3BW");
        customer4.setOccupation("Software Engineer");
        customer4.setAnnualIncome("GBP 85000");
        customer4.setSourceOfFunds("Employment");
        customerRepository.save(customer4);
        Account savings4 = createAccount(customer4, "SB-DEMO-004", AccountType.SAVINGS,
                new BigDecimal("300000.00"), AccountLocationType.METRO);
        log.info("[DemoDataSeeder] ✔ Ethan Clarke  | userId={} | savings={} | (UK NRI)",
                user4.getUserId(), savings4.getAccountNumber());

        // ── International NRI Customer 5: Sofia Reyes (USA) ─────────────────
        User user5 = createUser("demo123", "USER");
        Customer customer5 = createCustomer(user5, "Sofia Reyes", "sofia.reyes@demo.bank",
                "+12125550199", 31, Gender.FEMALE, "American", "United States of America",
                "1600 Pennsylvania Avenue", "Washington D.C.", "DC", "20500");
        customer5.setOccupation("Financial Analyst");
        customer5.setAnnualIncome("USD 110000");
        customer5.setSourceOfFunds("Employment");
        customerRepository.save(customer5);
        Account savings5 = createAccount(customer5, "SB-DEMO-005", AccountType.SAVINGS,
                new BigDecimal("450000.00"), AccountLocationType.METRO);
        Account current5 = createAccount(customer5, "CA-DEMO-005", AccountType.CURRENT,
                new BigDecimal("120000.00"), AccountLocationType.METRO);
        log.info("[DemoDataSeeder] ✔ Sofia Reyes   | userId={} | savings={} | current={} | (USA NRI)",
                user5.getUserId(), savings5.getAccountNumber(), current5.getAccountNumber());

        // ── International NRI Customer 6: Liang Wei (Singapore) ─────────────
        User user6 = createUser("demo123", "USER");
        Customer customer6 = createCustomer(user6, "Liang Wei", "liang.wei@demo.bank",
                "+6591234567", 40, Gender.MALE, "Singaporean", "Singapore",
                "1 Raffles Place", "Singapore", "Central Region", "048616");
        customer6.setOccupation("Investment Manager");
        customer6.setAnnualIncome("SGD 180000");
        customer6.setSourceOfFunds("Business Income");
        customerRepository.save(customer6);
        Account savings6 = createAccount(customer6, "SB-DEMO-006", AccountType.SAVINGS,
                new BigDecimal("750000.00"), AccountLocationType.METRO);
        log.info("[DemoDataSeeder] ✔ Liang Wei     | userId={} | savings={} | (Singapore NRI)",
                user6.getUserId(), savings6.getAccountNumber());

        log.info("[DemoDataSeeder] ══════════════════════════════════════════════════════════════");
        log.info("[DemoDataSeeder]  DEMO ACCOUNTS READY — Use these credentials to login:");
        log.info("[DemoDataSeeder]  ─────────────────────────── DOMESTIC USERS ──────────────────");
        log.info("[DemoDataSeeder]  Arjun Mehta  (India)     → userId: {}  password: demo123", user1.getUserId());
        log.info("[DemoDataSeeder]  Priya Sharma (India)     → userId: {}  password: demo123", user2.getUserId());
        log.info("[DemoDataSeeder]  Vikram Patel (India)     → userId: {}  password: demo123", user3.getUserId());
        log.info("[DemoDataSeeder]  ─────────────────────── INTERNATIONAL / NRI USERS ───────────");
        log.info("[DemoDataSeeder]  Ethan Clarke (UK)        → userId: {}  password: demo123", user4.getUserId());
        log.info("[DemoDataSeeder]  Sofia Reyes  (USA)       → userId: {}  password: demo123", user5.getUserId());
        log.info("[DemoDataSeeder]  Liang Wei    (Singapore) → userId: {}  password: demo123", user6.getUserId());
        log.info("[DemoDataSeeder]  ───────────────────────────── NOTE ──────────────────────────");
        log.info("[DemoDataSeeder]  LOGIN uses OTP — the OTP will appear HERE in this terminal.");
        log.info("[DemoDataSeeder]  POST /api/auth/login  → receives OTP → POST /api/auth/verify-otp");
        log.info("[DemoDataSeeder]  Swagger UI: http://localhost:8080/swagger-ui");
        log.info("[DemoDataSeeder] ══════════════════════════════════════════════════════════════");
    }

    // ─── Helpers ─────────────────────────────────────────────────────────────

    private User createUser(String rawPassword, String role) {
        User user = new User();
        user.setPassword(passwordEncoder.encode(rawPassword));
        user.setRole(role);
        user.setEnabled(true);
        return userRepository.save(user);
    }

    private Customer createCustomer(User user, String name, String email, String phone,
                                    int age, Gender gender, String nationality, String country,
                                    String addressLine1, String city, String state, String pinCode) {
        Customer customer = new Customer();
        customer.setCustomerName(name);
        customer.setEmailId(email);
        customer.setPhoneNo(phone);
        customer.setAge(age);
        customer.setGender(gender);
        customer.setNationality(nationality);
        customer.setCountry(country);
        customer.setAddressLine1(addressLine1);
        customer.setCity(city);
        customer.setState(state);
        customer.setPinCode(pinCode);
        customer.setUser(user);
        return customerRepository.save(customer);
    }

    private Account createAccount(Customer customer, String accountNumber, AccountType type,
                                   BigDecimal balance, AccountLocationType locationType) {
        Account account = new Account();
        account.setAccountNumber(accountNumber);
        account.setAccountType(type);
        account.setBalance(balance);
        account.setStatus(AccountStatus.ACTIVE);
        account.setLocationType(locationType);
        account.setCreatedDate(LocalDateTime.now());
        account.setCustomer(customer);
        return accountRepository.save(account);
    }
}
