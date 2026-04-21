package com.InternetBankingApplication.Silverstone.Controllers;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import com.InternetBankingApplication.Silverstone.DTOs.InsuranceClaimRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.InsuranceClaimResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.InsurancePolicyRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.InsurancePolicyResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.InsuranceProductResponseDTO;
import com.InternetBankingApplication.Silverstone.Services.InsuranceService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/insurance")
@RequiredArgsConstructor
@Validated
@Tag(name = "Insurance APIs", description = "Insurance catalog, policies, risk scoring, and claims")
public class InsuranceController {

    private final InsuranceService insuranceService;

    @Operation(summary = "Get insurance catalog")
    @GetMapping("/products")
    public ResponseEntity<List<InsuranceProductResponseDTO>> getInsuranceProducts() {
        return ResponseEntity.ok(insuranceService.getInsuranceProducts());
    }

    @Operation(summary = "Get insurance product by code")
    @GetMapping("/products/{code}")
    public ResponseEntity<InsuranceProductResponseDTO> getInsuranceProductByCode(@PathVariable String code) {
        return ResponseEntity.ok(insuranceService.getInsuranceProductByCode(code));
    }

    @Operation(summary = "Purchase insurance policy")
    @PostMapping("/{customerId}")
    public ResponseEntity<InsurancePolicyResponseDTO> purchaseInsurance(
            @PathVariable Long customerId,
            @Valid @RequestBody InsurancePolicyRequestDTO request) {
        return ResponseEntity.ok(insuranceService.purchaseInsurance(customerId, request));
    }

    @Operation(summary = "Get all insurance policies for a customer")
    @GetMapping("/{customerId}")
    public ResponseEntity<List<InsurancePolicyResponseDTO>> getPoliciesByCustomerId(@PathVariable Long customerId) {
        return ResponseEntity.ok(insuranceService.getPoliciesByCustomerId(customerId));
    }

    @Operation(summary = "Get policy by ID")
    @GetMapping("/policies/{policyId}")
    public ResponseEntity<InsurancePolicyResponseDTO> getPolicyById(@PathVariable Long policyId) {
        return ResponseEntity.ok(insuranceService.getPolicyById(policyId));
    }

    @Operation(summary = "File an insurance claim")
    @PostMapping("/{policyId}/claim")
    public ResponseEntity<InsuranceClaimResponseDTO> fileClaim(
            @PathVariable Long policyId,
            @Valid @RequestBody InsuranceClaimRequestDTO request) {
        return ResponseEntity.ok(insuranceService.fileClaim(policyId, request));
    }
}