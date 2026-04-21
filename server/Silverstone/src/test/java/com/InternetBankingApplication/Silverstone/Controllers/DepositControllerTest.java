package com.InternetBankingApplication.Silverstone.Controllers;

import com.InternetBankingApplication.Silverstone.Config.SecurityConfig;
import com.InternetBankingApplication.Silverstone.DTOs.FixedDepositCreateRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.FixedDepositResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.FixedDepositWithdrawalRequestDTO;
import com.InternetBankingApplication.Silverstone.Enums.FixedDepositStatus;
import com.InternetBankingApplication.Silverstone.Services.FixedDepositService;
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

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(DepositController.class)
@MockBean(JpaMetamodelMappingContext.class)
@Import(SecurityConfig.class)
@DisplayName("Deposit Controller Tests")
class DepositControllerTest {

    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;
    @MockBean FixedDepositService fixedDepositService;

    private FixedDepositResponseDTO sampleFD() {
        FixedDepositResponseDTO dto = new FixedDepositResponseDTO();
        dto.setFdId(1L);
        dto.setFdNumber("FD-DEMO-001");
        dto.setCustomerId(10L);
        dto.setSourceAccountId(2L);
        dto.setSourceAccountNumber("SB-DEMO-001");
        dto.setPrincipal(new BigDecimal("50000.00"));
        dto.setAnnualInterestRate(6.5);
        dto.setTenureDays(365);
        dto.setStartDate(LocalDate.now());
        dto.setMaturityDate(LocalDate.now().plusDays(365));
        dto.setMaturityAmount(new BigDecimal("53250.00"));
        dto.setStatus(FixedDepositStatus.ACTIVE);
        dto.setAutoRenew(false);
        dto.setGracePeriodDays(10);
        return dto;
    }

    private FixedDepositCreateRequestDTO validCreateRequest() {
        FixedDepositCreateRequestDTO req = new FixedDepositCreateRequestDTO();
        req.setPrincipal(new BigDecimal("50000.00"));
        req.setAnnualInterestRate(6.5);
        req.setTenureDays(365);
        req.setSourceAccountId(2L);
        req.setAutoRenew(false);
        return req;
    }

    // ── POST /api/deposits/fd/{customerId} ────────────────────────────────

    @Test
    @DisplayName("DEP-1: create FD with valid request returns 200 with FD number")
    void createFD_valid_200() throws Exception {
        Mockito.when(fixedDepositService.createFixedDeposit(eq(10L), any()))
                .thenReturn(sampleFD());
        mockMvc.perform(post("/api/deposits/fd/10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validCreateRequest())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fdNumber").value("FD-DEMO-001"))
                .andExpect(jsonPath("$.status").value("ACTIVE"))
                .andExpect(jsonPath("$.principal").value(50000.00));
    }

    @Test
    @DisplayName("DEP-2: create FD with missing principal returns 400")
    void createFD_missingPrincipal_400() throws Exception {
        FixedDepositCreateRequestDTO req = validCreateRequest();
        req.setPrincipal(null);
        mockMvc.perform(post("/api/deposits/fd/10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("DEP-3: create FD with negative principal returns 400")
    void createFD_negativePrincipal_400() throws Exception {
        FixedDepositCreateRequestDTO req = validCreateRequest();
        req.setPrincipal(new BigDecimal("-1000.00"));
        mockMvc.perform(post("/api/deposits/fd/10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("DEP-4: create FD with missing source account ID returns 400")
    void createFD_missingSourceAccount_400() throws Exception {
        FixedDepositCreateRequestDTO req = validCreateRequest();
        req.setSourceAccountId(null);
        mockMvc.perform(post("/api/deposits/fd/10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    // ── GET /api/deposits/{customerId} ────────────────────────────────────

    @Test
    @DisplayName("DEP-5: get all fixed deposits for customer returns 200 with list")
    void getFDsByCustomer_200() throws Exception {
        Mockito.when(fixedDepositService.getFixedDepositsByCustomerId(10L))
                .thenReturn(List.of(sampleFD()));
        mockMvc.perform(get("/api/deposits/10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].fdNumber").value("FD-DEMO-001"));
    }

    @Test
    @DisplayName("DEP-6: get FDs for customer with no FDs returns empty list")
    void getFDsByCustomer_empty_200() throws Exception {
        Mockito.when(fixedDepositService.getFixedDepositsByCustomerId(77L))
                .thenReturn(List.of());
        mockMvc.perform(get("/api/deposits/77"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    // ── GET /api/deposits/fd/{fdId} ───────────────────────────────────────

    @Test
    @DisplayName("DEP-7: get single FD by ID returns 200 with maturity details")
    void getFDById_valid_200() throws Exception {
        Mockito.when(fixedDepositService.getFixedDepositById(1L))
                .thenReturn(sampleFD());
        mockMvc.perform(get("/api/deposits/fd/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fdId").value(1))
                .andExpect(jsonPath("$.annualInterestRate").value(6.5))
                .andExpect(jsonPath("$.tenureDays").value(365));
    }

    @Test
    @DisplayName("DEP-8: get FD by non-existent ID propagates service exception")
    void getFDById_notFound_500() throws Exception {
        Mockito.when(fixedDepositService.getFixedDepositById(999L))
                .thenThrow(new RuntimeException("FD not found"));
        mockMvc.perform(get("/api/deposits/fd/999"))
                .andExpect(status().is5xxServerError());
    }

    // ── POST /api/deposits/{fdId}/withdraw ────────────────────────────────

    @Test
    @DisplayName("DEP-9: withdraw FD with valid credentials returns 200")
    void withdrawFD_valid_200() throws Exception {
        FixedDepositResponseDTO withdrawn = sampleFD();
        withdrawn.setStatus(FixedDepositStatus.WITHDRAWN);
        Mockito.when(fixedDepositService.withdrawFixedDeposit(eq(1L), any()))
                .thenReturn(withdrawn);
        FixedDepositWithdrawalRequestDTO req = new FixedDepositWithdrawalRequestDTO();
        req.setUserId(5L);
        req.setPassword("demo123");
        mockMvc.perform(post("/api/deposits/1/withdraw")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("WITHDRAWN"));
    }

    @Test
    @DisplayName("DEP-10: withdraw FD with missing password returns 400")
    void withdrawFD_missingPassword_400() throws Exception {
        FixedDepositWithdrawalRequestDTO req = new FixedDepositWithdrawalRequestDTO();
        req.setUserId(5L);
        // password omitted
        mockMvc.perform(post("/api/deposits/1/withdraw")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("DEP-11: withdraw FD with missing userId returns 400")
    void withdrawFD_missingUserId_400() throws Exception {
        FixedDepositWithdrawalRequestDTO req = new FixedDepositWithdrawalRequestDTO();
        req.setPassword("demo123");
        // userId omitted
        mockMvc.perform(post("/api/deposits/1/withdraw")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("DEP-12: withdraw FD with wrong credentials propagates exception")
    void withdrawFD_invalidCredentials_500() throws Exception {
        Mockito.when(fixedDepositService.withdrawFixedDeposit(eq(1L), any()))
                .thenThrow(new RuntimeException("Invalid credentials"));
        FixedDepositWithdrawalRequestDTO req = new FixedDepositWithdrawalRequestDTO();
        req.setUserId(5L);
        req.setPassword("wrongpass");
        mockMvc.perform(post("/api/deposits/1/withdraw")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().is5xxServerError());
    }
}
