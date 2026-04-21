package com.InternetBankingApplication.Silverstone.Controllers;

import java.security.Principal;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import com.InternetBankingApplication.Silverstone.DTOs.AdminAccountActionResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminAccountResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminAuditLogResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminCustomerResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminFraudAlertDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminModuleStatusDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminOverviewDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminTransactionDTO;
import com.InternetBankingApplication.Silverstone.Services.AdminService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@Validated
@Tag(name = "Admin APIs", description = "Bank manager and central authority control panel")
public class AdminController {

    private final AdminService adminService;

    @Operation(summary = "Admin overview")
    @GetMapping("/overview")
    public ResponseEntity<AdminOverviewDTO> getOverview() {
        return ResponseEntity.ok(adminService.getOverview());
    }

    @Operation(summary = "List all customers")
    @GetMapping("/customers")
    public ResponseEntity<List<AdminCustomerResponseDTO>> getCustomers() {
        return ResponseEntity.ok(adminService.getCustomers());
    }

    @Operation(summary = "Get customer by ID")
    @GetMapping("/customers/{customerId}")
    public ResponseEntity<AdminCustomerResponseDTO> getCustomer(@PathVariable Long customerId) {
        return ResponseEntity.ok(adminService.getCustomer(customerId));
    }

    @Operation(summary = "List all accounts")
    @GetMapping("/accounts")
    public ResponseEntity<List<AdminAccountResponseDTO>> getAccounts() {
        return ResponseEntity.ok(adminService.getAccounts());
    }

    @Operation(summary = "Approve account")
    @PostMapping("/accounts/{accountNumber}/approve")
    public ResponseEntity<AdminAccountActionResponseDTO> approveAccount(
            @PathVariable String accountNumber,
            Principal principal) {
        return ResponseEntity.ok(adminService.approveAccount(accountNumber, principalName(principal)));
    }

    @Operation(summary = "Reject account")
    @PostMapping("/accounts/{accountNumber}/reject")
    public ResponseEntity<AdminAccountActionResponseDTO> rejectAccount(
            @PathVariable String accountNumber,
            Principal principal) {
        return ResponseEntity.ok(adminService.rejectAccount(accountNumber, principalName(principal)));
    }

    @Operation(summary = "Suspend account")
    @PostMapping("/accounts/{accountNumber}/suspend")
    public ResponseEntity<AdminAccountActionResponseDTO> suspendAccount(
            @PathVariable String accountNumber,
            Principal principal) {
        return ResponseEntity.ok(adminService.suspendAccount(accountNumber, principalName(principal)));
    }

    @Operation(summary = "Get monitored ledger feed")
    @GetMapping("/transactions")
    public ResponseEntity<List<AdminTransactionDTO>> getTransactions() {
        return ResponseEntity.ok(adminService.getTransactions());
    }

    @Operation(summary = "Get fraud alerts")
    @GetMapping("/fraud-alerts")
    public ResponseEntity<List<AdminFraudAlertDTO>> getFraudAlerts() {
        return ResponseEntity.ok(adminService.getFraudAlerts());
    }

    @Operation(summary = "Resolve fraud alert")
    @PostMapping("/fraud-alerts/{fraudAlertId}/resolve")
    public ResponseEntity<AdminFraudAlertDTO> resolveFraudAlert(
            @PathVariable Long fraudAlertId,
            @RequestParam(required = false) String notes,
            Principal principal) {
        return ResponseEntity.ok(adminService.resolveFraudAlert(fraudAlertId, principalName(principal), notes));
    }

    @Operation(summary = "Get module status")
    @GetMapping("/modules/status")
    public ResponseEntity<List<AdminModuleStatusDTO>> getModuleStatus() {
        return ResponseEntity.ok(adminService.getModuleStatus());
    }

    @Operation(summary = "Get admin audit logs")
    @GetMapping("/audit-logs")
    public ResponseEntity<List<AdminAuditLogResponseDTO>> getAuditLogs() {
        return ResponseEntity.ok(adminService.getAuditLogs());
    }

    @Operation(summary = "Trigger demo fraud scan")
    @PostMapping("/fraud-scan/run")
    public ResponseEntity<String> runFraudScan(Principal principal) {
        adminService.runFraudScan();
        return ResponseEntity.ok("Fraud scan executed by " + principalName(principal));
    }

    private String principalName(Principal principal) {
        return principal != null ? principal.getName() : "SYSTEM";
    }
}