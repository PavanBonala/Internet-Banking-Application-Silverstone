package com.InternetBankingApplication.Silverstone.Controllers;

import java.util.List;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import com.InternetBankingApplication.Silverstone.DTOs.BeneficiaryRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.BeneficiaryResponseDTO;
import com.InternetBankingApplication.Silverstone.Services.BeneficiaryService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/beneficiaries")
@RequiredArgsConstructor
@Validated
@Tag(name = "Beneficiary APIs", description = "Saved transfer payee management")
public class BeneficiaryController {

    private final BeneficiaryService beneficiaryService;

    @Operation(summary = "Add a beneficiary for a customer")
    @PostMapping("/customer/{customerId}")
    public ResponseEntity<BeneficiaryResponseDTO> addBeneficiary(
            @PathVariable Long customerId,
            @Valid @RequestBody BeneficiaryRequestDTO request) {
        return ResponseEntity.ok(beneficiaryService.addBeneficiary(customerId, request));
    }

    @Operation(summary = "Get all beneficiaries for a customer")
    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<BeneficiaryResponseDTO>> getBeneficiariesByCustomerId(@PathVariable Long customerId) {
        return ResponseEntity.ok(beneficiaryService.getBeneficiariesByCustomerId(customerId));
    }

    @Operation(summary = "Get single beneficiary by id")
    @GetMapping("/{beneficiaryId}")
    public ResponseEntity<BeneficiaryResponseDTO> getBeneficiaryById(@PathVariable Long beneficiaryId) {
        return ResponseEntity.ok(beneficiaryService.getBeneficiaryById(beneficiaryId));
    }

    @Operation(summary = "Update beneficiary")
    @PutMapping("/{beneficiaryId}")
    public ResponseEntity<BeneficiaryResponseDTO> updateBeneficiary(
            @PathVariable Long beneficiaryId,
            @Valid @RequestBody BeneficiaryRequestDTO request) {
        return ResponseEntity.ok(beneficiaryService.updateBeneficiary(beneficiaryId, request));
    }

    @Operation(summary = "Delete beneficiary")
    @DeleteMapping("/{beneficiaryId}")
    public ResponseEntity<Void> deleteBeneficiary(@PathVariable Long beneficiaryId) {
        beneficiaryService.deleteBeneficiary(beneficiaryId);
        return ResponseEntity.noContent().build();
    }
}