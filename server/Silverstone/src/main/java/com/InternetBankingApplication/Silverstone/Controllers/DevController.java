package com.InternetBankingApplication.Silverstone.Controllers;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.InternetBankingApplication.Silverstone.Entities.Admin;
import com.InternetBankingApplication.Silverstone.Entities.Customer;
import com.InternetBankingApplication.Silverstone.Entities.User;
import com.InternetBankingApplication.Silverstone.Enums.Gender;
import com.InternetBankingApplication.Silverstone.Repositories.AdminRepository;
import com.InternetBankingApplication.Silverstone.Repositories.CustomerRepository;
import com.InternetBankingApplication.Silverstone.Repositories.UserRepository;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/dev")
@RequiredArgsConstructor
public class DevController {

    private final UserRepository userRepository;
    private final AdminRepository adminRepository;
    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;

    @PostMapping("/create-admin")
    public ResponseEntity<Map<String, Object>> createAdmin() {
        User user = new User();
        user.setPassword(passwordEncoder.encode("admin123"));
        user.setRole("ADMIN");
        user.setEnabled(true);
        user = userRepository.save(user);

        Admin admin = new Admin();
        admin.setAdminName("Test Admin");
        admin.setAdminContact("9999999999");
        admin.setAdminEmailId("admin@test.com");
        admin.setUser(user);
        adminRepository.save(admin);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Admin created successfully");
        response.put("userId", user.getUserId());
        response.put("role", "ADMIN");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/create-customer")
public ResponseEntity<Map<String, Object>> createCustomer() {

    long timestamp = System.currentTimeMillis();

    User user = new User();
    user.setPassword(passwordEncoder.encode("user123"));
    user.setRole("USER");
    user.setEnabled(true);
    user = userRepository.save(user);

    Customer customer = new Customer();
    customer.setCustomerName("Test User");
    customer.setEmailId("user" + timestamp + "@test.com");
    customer.setPhoneNo("9" + (100000000 + (timestamp % 900000000)));
    customer.setAge(25);
    customer.setGender(Gender.MALE);
    customer.setUser(user);

    customerRepository.save(customer);

    Map<String, Object> response = new HashMap<>();
    response.put("message", "Customer created successfully");
    response.put("userId", user.getUserId());
    return ResponseEntity.ok(response);
}
}