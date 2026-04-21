package com.InternetBankingApplication.Silverstone.Controllers;

import com.InternetBankingApplication.Silverstone.DTOs.*;
import com.InternetBankingApplication.Silverstone.Enums.InvestmentType;
import com.InternetBankingApplication.Silverstone.Enums.SipFrequency;
import com.InternetBankingApplication.Silverstone.Enums.SipStatus;
import com.InternetBankingApplication.Silverstone.Services.SipService;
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
 * SipController - 10 test cases covering all 5 endpoints.
 */
@WebMvcTest(SipController.class)
@MockBean(JpaMetamodelMappingContext.class)
@Import(SecurityConfig.class)
@DisplayName("SIP Controller Tests")
class SipControllerTest {

    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;
    @MockBean  SipService sipService;

    private SipResponseDTO sampleSip() {
        SipResponseDTO s = new SipResponseDTO();
        s.setSipId(1L);
        s.setCustomerId(1L);
        s.setFundName("Bluechip Equity Fund");
        s.setInvestmentType(InvestmentType.MUTUAL_FUNDS);
        s.setAmount(new BigDecimal("5000.00"));
        s.setFrequency(SipFrequency.MONTHLY);
        s.setTenureMonths(12);
        s.setStatus(SipStatus.ACTIVE);
        return s;
    }

    // POST /api/sip/create/{customerId}

    @Test @DisplayName("SIP-1: create SIP returns ACTIVE SIP")
    void createSip_valid_200() throws Exception {
        SipCreateRequestDTO req = new SipCreateRequestDTO();
        req.setFundName("Bluechip Equity Fund");
        req.setSymbol("NIFTY50");
        req.setInvestmentType(InvestmentType.MUTUAL_FUNDS);
        req.setAmount(new BigDecimal("5000"));
        req.setFrequency(SipFrequency.MONTHLY);
        req.setTenureMonths(12);
        req.setSourceAccountId(1L);
        Mockito.when(sipService.createSip(eq(1L), any())).thenReturn(sampleSip());
        mockMvc.perform(post("/api/sip/create/1").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACTIVE"))
                .andExpect(jsonPath("$.sipId").value(1));
    }

    @Test @DisplayName("SIP-2: create SIP with no body returns error")
    void createSip_noBody_400() throws Exception {
        mockMvc.perform(post("/api/sip/create/1").contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().is5xxServerError());
    }

    // GET /api/sip/{customerId}

    @Test @DisplayName("SIP-3: get SIPs for customer returns list")
    void getSipsByCustomer_200() throws Exception {
        Mockito.when(sipService.getSipsByCustomerId(1L)).thenReturn(List.of(sampleSip()));
        mockMvc.perform(get("/api/sip/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
    }

    @Test @DisplayName("SIP-4: customer with no SIPs returns empty list")
    void getSipsByCustomer_empty_200() throws Exception {
        Mockito.when(sipService.getSipsByCustomerId(99L)).thenReturn(List.of());
        mockMvc.perform(get("/api/sip/99"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    // POST /api/sip/{sipId}/pause

    @Test @DisplayName("SIP-5: pause SIP returns PAUSED status")
    void pauseSip_200() throws Exception {
        SipResponseDTO paused = sampleSip();
        paused.setStatus(SipStatus.PAUSED);
        Mockito.when(sipService.pauseSip(1L)).thenReturn(paused);
        mockMvc.perform(post("/api/sip/1/pause"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PAUSED"));
    }

    @Test @DisplayName("SIP-6: pause unknown SIP - service throws, 500")
    void pauseSip_notFound_500() throws Exception {
        Mockito.when(sipService.pauseSip(999L)).thenThrow(new RuntimeException("SIP not found"));
        mockMvc.perform(post("/api/sip/999/pause"))
                .andExpect(status().is5xxServerError());
    }

    // POST /api/sip/{sipId}/execute

    @Test @DisplayName("SIP-7: execute SIP contribution returns updated SIP")
    void executeSip_200() throws Exception {
        Mockito.when(sipService.executeSip(1L)).thenReturn(sampleSip());
        mockMvc.perform(post("/api/sip/1/execute"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sipId").value(1));
    }

    @Test @DisplayName("SIP-8: execute paused SIP - service throws, 500")
    void executeSip_paused_500() throws Exception {
        Mockito.when(sipService.executeSip(2L)).thenThrow(new RuntimeException("SIP is paused"));
        mockMvc.perform(post("/api/sip/2/execute"))
                .andExpect(status().is5xxServerError());
    }

    // GET /api/sip/{sipId}/contributions

    @Test @DisplayName("SIP-9: get contributions for SIP returns list")
    void getContributions_200() throws Exception {
        SipContributionDTO contrib = new SipContributionDTO();
        contrib.setContributionId(1L);
        contrib.setAmount(new BigDecimal("5000.00"));
        contrib.setStatus(SipStatus.ACTIVE);
        Mockito.when(sipService.getContributions(1L)).thenReturn(List.of(contrib));
        mockMvc.perform(get("/api/sip/1/contributions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].amount").value(5000.0));
    }

    @Test @DisplayName("SIP-10: get contributions for SIP with no history returns empty list")
    void getContributions_empty_200() throws Exception {
        Mockito.when(sipService.getContributions(2L)).thenReturn(List.of());
        mockMvc.perform(get("/api/sip/2/contributions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }
}
