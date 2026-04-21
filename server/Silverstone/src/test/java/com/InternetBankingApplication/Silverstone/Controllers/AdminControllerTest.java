package com.InternetBankingApplication.Silverstone.Controllers;

import com.InternetBankingApplication.Silverstone.Config.SecurityConfig;
import com.InternetBankingApplication.Silverstone.DTOs.*;
import com.InternetBankingApplication.Silverstone.Services.AdminService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.data.jpa.mapping.JpaMetamodelMappingContext;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(AdminController.class)
@MockBean(JpaMetamodelMappingContext.class)
@Import(SecurityConfig.class)
@DisplayName("Admin Controller Tests")
class AdminControllerTest {

    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;
    @MockBean AdminService adminService;

    private AdminOverviewDTO sampleOverview() {
        return new AdminOverviewDTO("Silverstone Bank", 50L, 80L, 72L, 3L, 2L, 3L,
                5L, 2L, 1000L, 200L, 4L, 6L, 6L);
    }

    private AdminCustomerResponseDTO sampleCustomer() {
        return new AdminCustomerResponseDTO(1L, "Arjun Mehta", "arjun@demo.bank",
                "9876543210", 10L, 2, 2, List.of("SB-DEMO-001", "CA-DEMO-001"));
    }

    private AdminFraudAlertDTO sampleFraudAlert() {
        AdminFraudAlertDTO dto = new AdminFraudAlertDTO();
        dto.setFraudAlertId(1L);
        dto.setReferenceKey("ALERT-001");
        dto.setAlertType("HIGH_WITHDRAWAL");
        dto.setSeverity("HIGH");
        dto.setStatus("OPEN");
        dto.setSummary("Unusually large withdrawal detected");
        dto.setCustomerId(10L);
        dto.setCustomerName("Arjun Mehta");
        dto.setAccountNumber("SB-DEMO-001");
        dto.setModuleName("AccountModule");
        dto.setRiskScore(85.0);
        dto.setCreatedAt(LocalDateTime.now());
        return dto;
    }

    // ── GET /api/admin/overview ───────────────────────────────────────────

    @Test
    @DisplayName("ADM-1: get overview returns 200 with bank stats")
    void getOverview_200() throws Exception {
        Mockito.when(adminService.getOverview()).thenReturn(sampleOverview());
        mockMvc.perform(get("/api/admin/overview"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.bankName").value("Silverstone Bank"))
                .andExpect(jsonPath("$.customersCount").value(50))
                .andExpect(jsonPath("$.pendingApprovals").value(4));
    }

    // ── GET /api/admin/customers ──────────────────────────────────────────

    @Test
    @DisplayName("ADM-2: list all customers returns 200 with customer list")
    void getCustomers_200() throws Exception {
        Mockito.when(adminService.getCustomers()).thenReturn(List.of(sampleCustomer()));
        mockMvc.perform(get("/api/admin/customers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].customerName").value("Arjun Mehta"))
                .andExpect(jsonPath("$[0].activeAccountCount").value(2));
    }

    @Test
    @DisplayName("ADM-3: list customers returns empty list when no customers")
    void getCustomers_empty_200() throws Exception {
        Mockito.when(adminService.getCustomers()).thenReturn(List.of());
        mockMvc.perform(get("/api/admin/customers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    // ── GET /api/admin/customers/{customerId} ─────────────────────────────

    @Test
    @DisplayName("ADM-4: get customer by valid ID returns 200")
    void getCustomer_valid_200() throws Exception {
        Mockito.when(adminService.getCustomer(1L)).thenReturn(sampleCustomer());
        mockMvc.perform(get("/api/admin/customers/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.customerId").value(1))
                .andExpect(jsonPath("$.emailId").value("arjun@demo.bank"));
    }

    @Test
    @DisplayName("ADM-5: get customer by non-existent ID propagates exception")
    void getCustomer_notFound_500() throws Exception {
        Mockito.when(adminService.getCustomer(999L))
                .thenThrow(new RuntimeException("Customer not found"));
        mockMvc.perform(get("/api/admin/customers/999"))
                .andExpect(status().is5xxServerError());
    }

    // ── POST /api/admin/accounts/{accountNumber}/approve ─────────────────

    @Test
    @DisplayName("ADM-6: approve account returns 200 with action response")
    void approveAccount_200() throws Exception {
        AdminAccountActionResponseDTO resp = new AdminAccountActionResponseDTO();
        resp.setAccountNumber("SB-DEMO-001");
        resp.setAction("APPROVED");
        resp.setCurrentStatus("ACTIVE");
        Mockito.when(adminService.approveAccount(eq("SB-DEMO-001"), any())).thenReturn(resp);
        mockMvc.perform(post("/api/admin/accounts/SB-DEMO-001/approve"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.action").value("APPROVED"));
    }

    // ── POST /api/admin/accounts/{accountNumber}/reject ───────────────────

    @Test
    @DisplayName("ADM-7: reject account returns 200 with action response")
    void rejectAccount_200() throws Exception {
        AdminAccountActionResponseDTO resp = new AdminAccountActionResponseDTO();
        resp.setAccountNumber("SB-DEMO-001");
        resp.setAction("REJECTED");
        resp.setCurrentStatus("REJECTED");
        Mockito.when(adminService.rejectAccount(eq("SB-DEMO-001"), any())).thenReturn(resp);
        mockMvc.perform(post("/api/admin/accounts/SB-DEMO-001/reject"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.action").value("REJECTED"));
    }

    // ── POST /api/admin/accounts/{accountNumber}/suspend ──────────────────

    @Test
    @DisplayName("ADM-8: suspend account returns 200 with action response")
    void suspendAccount_200() throws Exception {
        AdminAccountActionResponseDTO resp = new AdminAccountActionResponseDTO();
        resp.setAccountNumber("SB-DEMO-001");
        resp.setAction("SUSPENDED");
        resp.setCurrentStatus("SUSPENDED");
        Mockito.when(adminService.suspendAccount(eq("SB-DEMO-001"), any())).thenReturn(resp);
        mockMvc.perform(post("/api/admin/accounts/SB-DEMO-001/suspend"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.action").value("SUSPENDED"));
    }

    // ── GET /api/admin/fraud-alerts ───────────────────────────────────────

    @Test
    @DisplayName("ADM-9: get fraud alerts returns 200 with alert list")
    void getFraudAlerts_200() throws Exception {
        Mockito.when(adminService.getFraudAlerts()).thenReturn(List.of(sampleFraudAlert()));
        mockMvc.perform(get("/api/admin/fraud-alerts"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].alertType").value("HIGH_WITHDRAWAL"))
                .andExpect(jsonPath("$[0].severity").value("HIGH"))
                .andExpect(jsonPath("$[0].riskScore").value(85.0));
    }

    @Test
    @DisplayName("ADM-10: resolve fraud alert returns 200 with resolved alert")
    void resolveFraudAlert_200() throws Exception {
        AdminFraudAlertDTO resolved = sampleFraudAlert();
        resolved.setStatus("RESOLVED");
        resolved.setResolvedBy("admin");
        resolved.setResolvedAt(LocalDateTime.now());
        Mockito.when(adminService.resolveFraudAlert(eq(1L), any(), any())).thenReturn(resolved);
        mockMvc.perform(post("/api/admin/fraud-alerts/1/resolve")
                        .param("notes", "False positive — customer confirmed"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RESOLVED"));
    }

    // ── GET /api/admin/audit-logs ─────────────────────────────────────────

    @Test
    @DisplayName("ADM-11: get audit logs returns 200")
    void getAuditLogs_200() throws Exception {
        AdminAuditLogResponseDTO log = new AdminAuditLogResponseDTO();
        log.setAuditLogId(1L);
        log.setAction("ACCOUNT_APPROVED");
        log.setAdminUserId("admin");
        log.setActionAt(LocalDateTime.now());
        Mockito.when(adminService.getAuditLogs()).thenReturn(List.of(log));
        mockMvc.perform(get("/api/admin/audit-logs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].action").value("ACCOUNT_APPROVED"));
    }

    // ── POST /api/admin/fraud-scan/run ────────────────────────────────────

    @Test
    @DisplayName("ADM-12: trigger fraud scan returns 200 with message")
    void runFraudScan_200() throws Exception {
        Mockito.doNothing().when(adminService).runFraudScan();
        mockMvc.perform(post("/api/admin/fraud-scan/run"))
                .andExpect(status().isOk());
    }
}
