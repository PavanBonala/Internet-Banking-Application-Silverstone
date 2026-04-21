package com.InternetBankingApplication.Silverstone.Controllers;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import com.InternetBankingApplication.Silverstone.DTOs.RewardAccountResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.RewardEarnRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.RewardRedeemRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.RewardRedemptionCatalogResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.RewardRedemptionResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.RewardRuleResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.RewardTransactionResponseDTO;
import com.InternetBankingApplication.Silverstone.Services.RewardService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/rewards")
@RequiredArgsConstructor
@Validated
@Tag(name = "Rewards APIs", description = "Rewards ledger, catalog, earn, redeem, and history")
public class RewardController {

    private final RewardService rewardService;

    @Operation(summary = "Get or create reward account")
    @GetMapping("/{customerId}")
    public ResponseEntity<RewardAccountResponseDTO> getRewardBalance(@PathVariable Long customerId) {
        return ResponseEntity.ok(rewardService.getOrCreateRewardAccount(customerId));
    }

    @Operation(summary = "Award reward points")
    @PostMapping("/{customerId}")
    public ResponseEntity<RewardAccountResponseDTO> addRewardPoints(
            @PathVariable Long customerId,
            @Valid @RequestBody RewardEarnRequestDTO request) {
        return ResponseEntity.ok(rewardService.addRewardPoints(customerId, request));
    }

    @Operation(summary = "Release pending points")
    @PostMapping("/{customerId}/release-pending")
    public ResponseEntity<RewardAccountResponseDTO> releasePendingPoints(@PathVariable Long customerId) {
        return ResponseEntity.ok(rewardService.releasePendingPoints(customerId));
    }

    @Operation(summary = "Get reward ledger history")
    @GetMapping("/history/{customerId}")
    public ResponseEntity<List<RewardTransactionResponseDTO>> getRewardHistory(@PathVariable Long customerId) {
        return ResponseEntity.ok(rewardService.getRewardHistory(customerId));
    }

    @Operation(summary = "Get redemption catalog")
    @GetMapping("/catalog")
    public ResponseEntity<List<RewardRedemptionCatalogResponseDTO>> getCatalog() {
        return ResponseEntity.ok(rewardService.getCatalog());
    }

    @Operation(summary = "Get reward rules")
    @GetMapping("/rules")
    public ResponseEntity<List<RewardRuleResponseDTO>> getRules() {
        return ResponseEntity.ok(rewardService.getRules());
    }

    @Operation(summary = "Redeem rewards")
    @PostMapping("/redeem")
    public ResponseEntity<RewardRedemptionResponseDTO> redeemRewards(@Valid @RequestBody RewardRedeemRequestDTO request) {
        return ResponseEntity.ok(rewardService.redeemRewards(request));
    }

    @Operation(summary = "Get redemption history")
    @GetMapping("/redemptions/{customerId}")
    public ResponseEntity<List<RewardRedemptionResponseDTO>> getRedemptions(@PathVariable Long customerId) {
        return ResponseEntity.ok(rewardService.getRedemptions(customerId));
    }
}