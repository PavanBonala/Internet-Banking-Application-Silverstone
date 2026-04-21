package com.InternetBankingApplication.Silverstone.Controllers;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import com.InternetBankingApplication.Silverstone.DTOs.SipContributionDTO;
import com.InternetBankingApplication.Silverstone.DTOs.SipCreateRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.SipResponseDTO;
import com.InternetBankingApplication.Silverstone.Services.SipService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/sip")
@RequiredArgsConstructor
@Validated
@Tag(name = "SIP APIs", description = "Systematic investment plan management")
public class SipController {

    private final SipService sipService;

    @Operation(summary = "Create a SIP")
    @PostMapping("/create/{customerId}")
    public ResponseEntity<SipResponseDTO> createSip(
            @PathVariable Long customerId,
            @Valid @RequestBody SipCreateRequestDTO request) {
        return ResponseEntity.ok(sipService.createSip(customerId, request));
    }

    @Operation(summary = "Get SIP details by customer")
    @GetMapping("/{customerId}")
    public ResponseEntity<List<SipResponseDTO>> getSipsByCustomerId(@PathVariable Long customerId) {
        return ResponseEntity.ok(sipService.getSipsByCustomerId(customerId));
    }

    @Operation(summary = "Pause a SIP")
    @PostMapping("/{sipId}/pause")
    public ResponseEntity<SipResponseDTO> pauseSip(@PathVariable Long sipId) {
        return ResponseEntity.ok(sipService.pauseSip(sipId));
    }

    @Operation(summary = "Execute a SIP contribution manually")
    @PostMapping("/{sipId}/execute")
    public ResponseEntity<SipResponseDTO> executeSip(@PathVariable Long sipId) {
        return ResponseEntity.ok(sipService.executeSip(sipId));
    }

    @Operation(summary = "Get contribution history for a SIP plan")
    @GetMapping("/{sipId}/contributions")
    public ResponseEntity<List<SipContributionDTO>> getContributions(@PathVariable Long sipId) {
        return ResponseEntity.ok(sipService.getContributions(sipId));
    }
}