package com.InternetBankingApplication.Silverstone.Controllers;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import com.InternetBankingApplication.Silverstone.DTOs.*;
import com.InternetBankingApplication.Silverstone.Services.LoanService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/loans")
@RequiredArgsConstructor
@Validated
@Tag(name = "Loan APIs", description = "Loan catalog, application, repayment, and credit profile")
public class LoanController {

    private final LoanService loanService;

    @Operation(summary = "Get all available loan products")
    @GetMapping("/products")
    public ResponseEntity<List<LoanCatalogItemDTO>> getLoanCatalog() {
        return ResponseEntity.ok(loanService.getLoanCatalog());
    }

    @Operation(summary = "Get customer credit profile")
    @GetMapping("/credit-profile/{customerId}")
    public ResponseEntity<CreditProfileDTO> getCreditProfile(@PathVariable Long customerId) {
        return ResponseEntity.ok(loanService.getCreditProfile(customerId));
    }

    @Operation(summary = "Apply for a loan")
    @PostMapping("/apply/{customerId}")
    public ResponseEntity<LoanApplicationResponseDTO> applyForLoan(
            @PathVariable Long customerId,
            @Valid @RequestBody LoanApplicationRequestDTO request) {
        return ResponseEntity.ok(loanService.applyForLoan(customerId, request));
    }

    @Operation(summary = "Repay a loan")
    @PostMapping("/{loanId}/repay")
    public ResponseEntity<LoanRepaymentResponseDTO> repayLoan(
            @PathVariable Long loanId,
            @Valid @RequestBody LoanRepaymentRequestDTO request) {
        return ResponseEntity.ok(loanService.repayLoan(loanId, request));
    }

    @Operation(summary = "Get all loans for customer")
    @GetMapping("/{customerId}")
    public ResponseEntity<List<LoanApplicationResponseDTO>> getLoansByCustomerId(@PathVariable Long customerId) {
        return ResponseEntity.ok(loanService.getLoansByCustomerId(customerId));
    }

    @Operation(summary = "Get one loan by ID")
    @GetMapping("/details/{loanId}")
    public ResponseEntity<LoanApplicationResponseDTO> getLoanById(@PathVariable Long loanId) {
        return ResponseEntity.ok(loanService.getLoanById(loanId));
    }

    @Operation(summary = "Get loan repayment schedule")
    @GetMapping("/{loanId}/schedule")
    public ResponseEntity<List<LoanRepaymentResponseDTO>> getLoanSchedule(@PathVariable Long loanId) {
        return ResponseEntity.ok(loanService.getLoanSchedule(loanId));
    }
}