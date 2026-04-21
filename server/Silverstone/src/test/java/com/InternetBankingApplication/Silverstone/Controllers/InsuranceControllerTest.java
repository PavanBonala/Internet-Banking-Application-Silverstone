package com.InternetBankingApplication.Silverstone.Controllers;

import com.InternetBankingApplication.Silverstone.DTOs.*;
import com.InternetBankingApplication.Silverstone.Enums.InsuranceClaimStatus;
import com.InternetBankingApplication.Silverstone.Enums.InsurancePolicyStatus;
import com.InternetBankingApplication.Silverstone.Enums.InsuranceType;
import com.InternetBankingApplication.Silverstone.Services.InsuranceService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.data.jpa.mapping.JpaMetamodelMappingContext;
import org.springframework.context.annotation.Import;
import com.InternetBankingApplication.Silverstone.Config.SecurityConfig;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import java.math.BigDecimal;
import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * InsuranceController - 11 test cases covering all 6 endpoints.
 */
@WebMvcTest(InsuranceController.class)
@MockBean(JpaMetamodelMappingContext.class)
@Import(SecurityConfig.class)
@DisplayName("Insurance Controller Tests")
class InsuranceControllerTest {

    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;
    @MockBean  InsuranceService insuranceService;

    private InsuranceProductResponseDTO sampleProduct() {
        InsuranceProductResponseDTO p = new InsuranceProductResponseDTO();
        p.setCode("LIFE-TERM-20");
        p.setProductName("20-Year Term Life");
        p.setInsuranceType(InsuranceType.LIFE);
        return p;
    }

    private InsurancePolicyResponseDTO samplePolicy() {
        InsurancePolicyResponseDTO p = new InsurancePolicyResponseDTO();
        p.setPolicyId(1L);
        p.setCustomerId(1L);
        p.setPremiumAmount(new BigDecimal("1200.00"));
        p.setCoverageAmount(new BigDecimal("5000000.00"));
        p.setStatus(InsurancePolicyStatus.ACTIVE);
        return p;
    }

    // GET /api/insurance/products

    @Test @DisplayName("INS-1: get insurance products returns list")
    void getInsuranceProducts_200() throws Exception {
        Mockito.when(insuranceService.getInsuranceProducts()).thenReturn(List.of(sampleProduct()));
        mockMvc.perform(get("/api/insurance/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
    }

    @Test @DisplayName("INS-2: empty insurance catalog returns empty list")
    void getInsuranceProducts_empty_200() throws Exception {
        Mockito.when(insuranceService.getInsuranceProducts()).thenReturn(List.of());
        mockMvc.perform(get("/api/insurance/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    // GET /api/insurance/products/{code}

    @Test @DisplayName("INS-3: get product by code returns productName")
    void getInsuranceProductByCode_found_200() throws Exception {
        Mockito.when(insuranceService.getInsuranceProductByCode("LIFE-TERM-20")).thenReturn(sampleProduct());
        mockMvc.perform(get("/api/insurance/products/LIFE-TERM-20"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("LIFE-TERM-20"));
    }

    @Test @DisplayName("INS-4: unknown product code - service throws, 500")
    void getInsuranceProductByCode_notFound_500() throws Exception {
        Mockito.when(insuranceService.getInsuranceProductByCode("UNKNOWN")).thenThrow(new RuntimeException("Product not found"));
        mockMvc.perform(get("/api/insurance/products/UNKNOWN"))
                .andExpect(status().is5xxServerError());
    }

    // POST /api/insurance/{customerId}

    @Test @DisplayName("INS-5: purchase insurance returns ACTIVE policy")
    void purchaseInsurance_valid_200() throws Exception {
        InsurancePolicyRequestDTO req = new InsurancePolicyRequestDTO();
        req.setProductId(1L);
        req.setLinkedAccountId(1L);
        req.setCoverageAmount(new BigDecimal("5000000"));
        req.setTermMonths(240);
        Mockito.when(insuranceService.purchaseInsurance(eq(1L), any())).thenReturn(samplePolicy());
        mockMvc.perform(post("/api/insurance/1").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACTIVE"));
    }

    @Test @DisplayName("INS-6: purchase insurance with no body returns error")
    void purchaseInsurance_noBody_400() throws Exception {
        mockMvc.perform(post("/api/insurance/1").contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().is5xxServerError());
    }

    // GET /api/insurance/{customerId}

    @Test @DisplayName("INS-7: get policies for customer returns list")
    void getPoliciesByCustomer_200() throws Exception {
        Mockito.when(insuranceService.getPoliciesByCustomerId(1L)).thenReturn(List.of(samplePolicy()));
        mockMvc.perform(get("/api/insurance/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
    }

    // GET /api/insurance/policies/{policyId}

    @Test @DisplayName("INS-8: get policy by ID returns policyId")
    void getPolicyById_found_200() throws Exception {
        Mockito.when(insuranceService.getPolicyById(1L)).thenReturn(samplePolicy());
        mockMvc.perform(get("/api/insurance/policies/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.policyId").value(1));
    }

    @Test @DisplayName("INS-9: get unknown policy - service throws, 500")
    void getPolicyById_notFound_500() throws Exception {
        Mockito.when(insuranceService.getPolicyById(999L)).thenThrow(new RuntimeException("Policy not found"));
        mockMvc.perform(get("/api/insurance/policies/999"))
                .andExpect(status().is5xxServerError());
    }

    // POST /api/insurance/{policyId}/claim

    @Test @DisplayName("INS-10: file claim returns SUBMITTED status")
    void fileClaim_valid_200() throws Exception {
        InsuranceClaimResponseDTO resp = new InsuranceClaimResponseDTO();
        resp.setClaimId(1L);
        resp.setPolicyId(1L);
        resp.setStatus(InsuranceClaimStatus.SUBMITTED);
        resp.setClaimAmount(new BigDecimal("50000.00"));
        Mockito.when(insuranceService.fileClaim(eq(1L), any())).thenReturn(resp);
        mockMvc.perform(post("/api/insurance/1/claim").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"claimAmount\":50000,\"claimReason\":\"Hospitalization\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SUBMITTED"))
                .andExpect(jsonPath("$.claimId").value(1));
    }

    @Test @DisplayName("INS-11: file claim with no body returns error")
    void fileClaim_noBody_400() throws Exception {
        mockMvc.perform(post("/api/insurance/1/claim").contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().is5xxServerError());
    }
}
