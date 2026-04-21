package com.InternetBankingApplication.Silverstone.Controllers;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import com.InternetBankingApplication.Silverstone.DTOs.BillPaymentRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.BillPaymentResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.BillerResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.ScheduledPaymentRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.ScheduledPaymentResponseDTO;
import com.InternetBankingApplication.Silverstone.Services.BillPaymentService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
@Validated
@Tag(name = "Bills and Payments APIs", description = "Billers, one-time payments, and scheduled autopay")
public class ScheduledPaymentController {

    private final BillPaymentService billPaymentService;

    @Operation(summary = "Get biller catalog")
    @GetMapping("/billers")
    public ResponseEntity<List<BillerResponseDTO>> getBillers() {
        return ResponseEntity.ok(billPaymentService.getBillers());
    }

    @Operation(summary = "Get biller by code")
    @GetMapping("/billers/{code}")
    public ResponseEntity<BillerResponseDTO> getBillerByCode(@PathVariable String code) {
        return ResponseEntity.ok(billPaymentService.getBillerByCode(code));
    }

    @Operation(summary = "Pay a bill now")
    @PostMapping("/pay/{customerId}")
    public ResponseEntity<BillPaymentResponseDTO> payBill(
            @PathVariable Long customerId,
            @Valid @RequestBody BillPaymentRequestDTO request) {
        return ResponseEntity.ok(billPaymentService.payBill(customerId, request));
    }

    @Operation(summary = "Create a scheduled payment")
    @PostMapping("/scheduled/{customerId}")
    public ResponseEntity<ScheduledPaymentResponseDTO> createScheduledPayment(
            @PathVariable Long customerId,
            @Valid @RequestBody ScheduledPaymentRequestDTO request) {
        return ResponseEntity.ok(billPaymentService.createScheduledPayment(customerId, request));
    }

    @Operation(summary = "Get scheduled payments for a customer")
    @GetMapping("/scheduled/{customerId}")
    public ResponseEntity<List<ScheduledPaymentResponseDTO>> getScheduledPayments(@PathVariable Long customerId) {
        return ResponseEntity.ok(billPaymentService.getScheduledPayments(customerId));
    }

    @Operation(summary = "Get scheduled payments due soon")
    @GetMapping("/scheduled/{customerId}/due-soon")
    public ResponseEntity<List<ScheduledPaymentResponseDTO>> getDueSoonScheduledPayments(@PathVariable Long customerId) {
        return ResponseEntity.ok(billPaymentService.getDueSoonScheduledPayments(customerId));
    }

    @Operation(summary = "Cancel scheduled payment")
    @DeleteMapping("/scheduled/{paymentId}")
    public ResponseEntity<ScheduledPaymentResponseDTO> cancelScheduledPayment(@PathVariable Long paymentId) {
        return ResponseEntity.ok(billPaymentService.cancelScheduledPayment(paymentId));
    }

    @Operation(summary = "Pause scheduled payment")
    @PostMapping("/scheduled/{paymentId}/pause")
    public ResponseEntity<ScheduledPaymentResponseDTO> pauseScheduledPayment(@PathVariable Long paymentId) {
        return ResponseEntity.ok(billPaymentService.pauseScheduledPayment(paymentId));
    }

    @Operation(summary = "Resume scheduled payment")
    @PostMapping("/scheduled/{paymentId}/resume")
    public ResponseEntity<ScheduledPaymentResponseDTO> resumeScheduledPayment(@PathVariable Long paymentId) {
        return ResponseEntity.ok(billPaymentService.resumeScheduledPayment(paymentId));
    }

    @Operation(summary = "Get bill payment history for a customer")
    @GetMapping("/history/{customerId}")
    public ResponseEntity<List<BillPaymentResponseDTO>> getPaymentHistory(@PathVariable Long customerId) {
        return ResponseEntity.ok(billPaymentService.getPaymentHistory(customerId));
    }
}