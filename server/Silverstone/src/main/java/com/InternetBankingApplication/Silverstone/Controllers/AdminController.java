package com.InternetBankingApplication.Silverstone.Controllers;

import java.security.Principal;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import com.InternetBankingApplication.Silverstone.DTOs.AdminAccountActionResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminAccountResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminAuditLogResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminCardActionResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminCardApplicationResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminCustomerResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminFraudAlertDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminLoanActionResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminLoanResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminModuleStatusDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminOverviewDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminRewardSummaryDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminTransactionDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminTravelBookingDTO;
import com.InternetBankingApplication.Silverstone.DTOs.RewardAccountResponseDTO;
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

    @Operation(summary = "Reactivate account")
    @PostMapping("/accounts/{accountNumber}/reactivate")
    public ResponseEntity<AdminAccountActionResponseDTO> reactivateAccount(
            @PathVariable String accountNumber,
            Principal principal) {
        return ResponseEntity.ok(adminService.reactivateAccount(accountNumber, principalName(principal)));
    }

    @Operation(summary = "List all transactions")
    @GetMapping("/transactions")
    public ResponseEntity<List<AdminTransactionDTO>> getTransactions() {
        return ResponseEntity.ok(adminService.getTransactions());
    }

    @Operation(summary = "List all fraud alerts")
    @GetMapping("/fraud-alerts")
    public ResponseEntity<List<AdminFraudAlertDTO>> getFraudAlerts() {
        return ResponseEntity.ok(adminService.getFraudAlerts());
    }

    @Operation(summary = "Resolve a fraud alert")
    @PostMapping("/fraud-alerts/{alertId}/resolve")
    public ResponseEntity<AdminFraudAlertDTO> resolveFraudAlert(
            @PathVariable Long alertId,
            Principal principal) {
        return ResponseEntity.ok(adminService.resolveFraudAlert(alertId, principalName(principal), ""));
    }

    @Operation(summary = "List module statuses")
    @GetMapping("/modules/status")
    public ResponseEntity<List<AdminModuleStatusDTO>> getModuleStatuses() {
        return ResponseEntity.ok(adminService.getModuleStatus());
    }

    @Operation(summary = "List audit logs")
    @GetMapping("/audit")
    public ResponseEntity<List<AdminAuditLogResponseDTO>> getAuditLogs() {
        return ResponseEntity.ok(adminService.getAuditLogs());
    }

    @Operation(summary = "Run fraud scan")
    @PostMapping("/fraud-scan/run")
    public ResponseEntity<String> runFraudScan(Principal principal) {
        adminService.runFraudScan();
        return ResponseEntity.ok("Fraud scan executed by " + principalName(principal));
    }

    @Operation(summary = "List all loan applications")
    @GetMapping("/loans")
    public ResponseEntity<List<AdminLoanResponseDTO>> getLoans() {
        return ResponseEntity.ok(adminService.getLoans());
    }

    @Operation(summary = "Approve a loan application")
    @PostMapping("/loans/{loanId}/approve")
    public ResponseEntity<AdminLoanActionResponseDTO> approveLoan(
            @PathVariable Long loanId,
            Principal principal) {
        return ResponseEntity.ok(adminService.approveLoan(loanId, principalName(principal)));
    }

    @Operation(summary = "Reject a loan application")
    @PostMapping("/loans/{loanId}/reject")
    public ResponseEntity<AdminLoanActionResponseDTO> rejectLoan(
            @PathVariable Long loanId,
            Principal principal) {
        return ResponseEntity.ok(adminService.rejectLoan(loanId, principalName(principal)));
    }

    @Operation(summary = "List all card applications")
    @GetMapping("/cards/applications")
    public ResponseEntity<List<AdminCardApplicationResponseDTO>> getCardApplications() {
        return ResponseEntity.ok(adminService.getCardApplications());
    }

    @Operation(summary = "Approve a card application")
    @PostMapping("/cards/applications/{applicationId}/approve")
    public ResponseEntity<AdminCardActionResponseDTO> approveCardApplication(
            @PathVariable Long applicationId,
            Principal principal) {
        return ResponseEntity.ok(adminService.approveCardApplication(applicationId, principalName(principal)));
    }

    @Operation(summary = "Reject a card application")
    @PostMapping("/cards/applications/{applicationId}/reject")
    public ResponseEntity<AdminCardActionResponseDTO> rejectCardApplication(
            @PathVariable Long applicationId,
            Principal principal) {
        return ResponseEntity.ok(adminService.rejectCardApplication(applicationId, principalName(principal)));
    }

    @Operation(summary = "List all customer reward account summaries")
    @GetMapping("/rewards")
    public ResponseEntity<List<AdminRewardSummaryDTO>> getRewardSummaries() {
        return ResponseEntity.ok(adminService.getRewardSummaries());
    }

    @Operation(summary = "Manually award reward points to a customer")
    @PostMapping("/rewards/{customerId}/award")
    public ResponseEntity<RewardAccountResponseDTO> awardRewardPoints(
            @PathVariable Long customerId,
            @RequestParam Long points,
            Principal principal) {
        return ResponseEntity.ok(adminService.awardRewardPoints(customerId, points, principalName(principal)));
    }

    @Operation(summary = "List all travel bookings")
    @GetMapping("/travel")
    public ResponseEntity<List<AdminTravelBookingDTO>> getTravelBookings() {
        return ResponseEntity.ok(adminService.getTravelBookings());
    }

    private String principalName(Principal principal) {
        return principal != null ? principal.getName() : "SYSTEM";
    }
}