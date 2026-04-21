package com.InternetBankingApplication.Silverstone.Controllers;

import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import com.InternetBankingApplication.Silverstone.DTOs.CustomerProfileDTO;
import com.InternetBankingApplication.Silverstone.DTOs.CustomerRegistrationRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.CustomerRegistrationResponseDTO;
import com.InternetBankingApplication.Silverstone.Services.CustomerService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
@Validated
@Tag(name = "Customer APIs", description = "Customer registration and profile lookup")
public class CustomerController {

    private final CustomerService customerService;

    @Operation(summary = "Register a new customer")
    @PostMapping("/register")
    public ResponseEntity<CustomerRegistrationResponseDTO> registerCustomer(
            @Valid @RequestBody CustomerRegistrationRequestDTO request) {
        return ResponseEntity.ok(customerService.registerCustomer(request));
    }

    @Operation(summary = "Get customer profile by logged-in user ID")
    @GetMapping("/by-user/{userId}")
    public ResponseEntity<CustomerProfileDTO> getProfileByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(customerService.getProfileByUserId(userId));
    }

    @Operation(summary = "Update customer profile (non-KYC editable fields)")
    @PutMapping("/{customerId}")
    public ResponseEntity<CustomerProfileDTO> updateProfile(
            @PathVariable Long customerId,
            @Valid @RequestBody CustomerProfileDTO dto) {
        return ResponseEntity.ok(customerService.updateProfile(customerId, dto));
    }
}