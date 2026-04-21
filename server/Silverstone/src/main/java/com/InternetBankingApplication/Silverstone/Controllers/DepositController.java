package com.InternetBankingApplication.Silverstone.Controllers;

import java.util.List;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import com.InternetBankingApplication.Silverstone.DTOs.FixedDepositCreateRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.FixedDepositResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.FixedDepositWithdrawalRequestDTO;
import com.InternetBankingApplication.Silverstone.Services.FixedDepositService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/deposits")
@RequiredArgsConstructor
@Validated
@Tag(name = "Fixed Deposit APIs", description = "Create, view, and withdraw fixed deposits")
public class DepositController {

    private final FixedDepositService fixedDepositService;

    @Operation(summary = "Create a fixed deposit")
    @PostMapping("/fd/{customerId}")
    public ResponseEntity<FixedDepositResponseDTO> createFixedDeposit(
            @PathVariable Long customerId,
            @Valid @RequestBody FixedDepositCreateRequestDTO request) {
        return ResponseEntity.ok(fixedDepositService.createFixedDeposit(customerId, request));
    }

    @Operation(summary = "Get all fixed deposits for a customer")
    @GetMapping("/{customerId}")
    public ResponseEntity<List<FixedDepositResponseDTO>> getFixedDepositsByCustomerId(@PathVariable Long customerId) {
        return ResponseEntity.ok(fixedDepositService.getFixedDepositsByCustomerId(customerId));
    }

    @Operation(summary = "Get a single fixed deposit by ID")
    @GetMapping("/fd/{fdId}")
    public ResponseEntity<FixedDepositResponseDTO> getFixedDepositById(@PathVariable Long fdId) {
        return ResponseEntity.ok(fixedDepositService.getFixedDepositById(fdId));
    }

    @Operation(summary = "Withdraw a fixed deposit early or at maturity")
    @PostMapping("/{fdId}/withdraw")
    public ResponseEntity<FixedDepositResponseDTO> withdrawFixedDeposit(
            @PathVariable Long fdId,
            @Valid @RequestBody FixedDepositWithdrawalRequestDTO request) {
        return ResponseEntity.ok(fixedDepositService.withdrawFixedDeposit(fdId, request));
    }
}