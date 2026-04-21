package com.InternetBankingApplication.Silverstone.Controllers;

import com.InternetBankingApplication.Silverstone.Config.SecurityConfig;
import com.InternetBankingApplication.Silverstone.DTOs.BeneficiaryRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.BeneficiaryResponseDTO;
import com.InternetBankingApplication.Silverstone.Services.BeneficiaryService;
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

@WebMvcTest(BeneficiaryController.class)
@MockBean(JpaMetamodelMappingContext.class)
@Import(SecurityConfig.class)
@DisplayName("Beneficiary Controller Tests")
class BeneficiaryControllerTest {

    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;
    @MockBean BeneficiaryService beneficiaryService;

    private BeneficiaryResponseDTO sampleBeneficiary() {
        BeneficiaryResponseDTO dto = new BeneficiaryResponseDTO();
        dto.setBeneficiaryId(1L);
        dto.setCustomerId(10L);
        dto.setBeneficiaryName("Rahul Kumar");
        dto.setAccountNumber("SB-999001");
        dto.setAccountHolderName("Rahul Kumar");
        dto.setBankName("State Bank of India");
        dto.setIfscCode("SBIN0001234");
        dto.setNickname("Rahul");
        dto.setVerified(true);
        dto.setCreatedAt(LocalDateTime.now());
        return dto;
    }

    private BeneficiaryRequestDTO validRequest() {
        BeneficiaryRequestDTO req = new BeneficiaryRequestDTO();
        req.setBeneficiaryName("Rahul Kumar");
        req.setAccountNumber("SB-999001");
        req.setAccountHolderName("Rahul Kumar");
        req.setBankName("State Bank of India");
        req.setIfscCode("SBIN0001234");
        req.setNickname("Rahul");
        return req;
    }

    // ── POST /api/beneficiaries/customer/{customerId} ─────────────────────

    @Test
    @DisplayName("BENE-1: add beneficiary with valid request returns 200")
    void addBeneficiary_valid_200() throws Exception {
        Mockito.when(beneficiaryService.addBeneficiary(eq(10L), any()))
                .thenReturn(sampleBeneficiary());
        mockMvc.perform(post("/api/beneficiaries/customer/10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validRequest())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.beneficiaryId").value(1))
                .andExpect(jsonPath("$.beneficiaryName").value("Rahul Kumar"))
                .andExpect(jsonPath("$.bankName").value("State Bank of India"));
    }

    @Test
    @DisplayName("BENE-2: add beneficiary for non-existent customer propagates service exception")
    void addBeneficiary_serviceThrows_500() throws Exception {
        Mockito.when(beneficiaryService.addBeneficiary(eq(999L), any()))
                .thenThrow(new RuntimeException("Customer not found"));
        mockMvc.perform(post("/api/beneficiaries/customer/999")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validRequest())))
                .andExpect(status().is5xxServerError());
    }

    @Test
    @DisplayName("BENE-3: add beneficiary with empty body returns 400")
    void addBeneficiary_emptyBody_400() throws Exception {
        mockMvc.perform(post("/api/beneficiaries/customer/10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest());
    }

    // ── GET /api/beneficiaries/customer/{customerId} ──────────────────────

    @Test
    @DisplayName("BENE-4: list beneficiaries for customer returns 200 with list")
    void getBeneficiariesByCustomerId_200() throws Exception {
        Mockito.when(beneficiaryService.getBeneficiariesByCustomerId(10L))
                .thenReturn(List.of(sampleBeneficiary()));
        mockMvc.perform(get("/api/beneficiaries/customer/10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].accountNumber").value("SB-999001"));
    }

    @Test
    @DisplayName("BENE-5: list beneficiaries for customer with no beneficiaries returns empty list")
    void getBeneficiariesByCustomerId_empty_200() throws Exception {
        Mockito.when(beneficiaryService.getBeneficiariesByCustomerId(77L))
                .thenReturn(List.of());
        mockMvc.perform(get("/api/beneficiaries/customer/77"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    // ── GET /api/beneficiaries/{beneficiaryId} ────────────────────────────

    @Test
    @DisplayName("BENE-6: get beneficiary by valid ID returns 200")
    void getBeneficiaryById_valid_200() throws Exception {
        Mockito.when(beneficiaryService.getBeneficiaryById(1L))
                .thenReturn(sampleBeneficiary());
        mockMvc.perform(get("/api/beneficiaries/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.beneficiaryId").value(1))
                .andExpect(jsonPath("$.verified").value(true));
    }

    @Test
    @DisplayName("BENE-7: get beneficiary by non-existent ID propagates exception")
    void getBeneficiaryById_notFound_500() throws Exception {
        Mockito.when(beneficiaryService.getBeneficiaryById(999L))
                .thenThrow(new RuntimeException("Beneficiary not found"));
        mockMvc.perform(get("/api/beneficiaries/999"))
                .andExpect(status().is5xxServerError());
    }

    // ── PUT /api/beneficiaries/{beneficiaryId} ────────────────────────────

    @Test
    @DisplayName("BENE-8: update beneficiary with valid data returns 200")
    void updateBeneficiary_valid_200() throws Exception {
        BeneficiaryResponseDTO updated = sampleBeneficiary();
        updated.setNickname("Rahul-Updated");
        Mockito.when(beneficiaryService.updateBeneficiary(eq(1L), any()))
                .thenReturn(updated);
        BeneficiaryRequestDTO req = validRequest();
        req.setNickname("Rahul-Updated");
        mockMvc.perform(put("/api/beneficiaries/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nickname").value("Rahul-Updated"));
    }

    // ── DELETE /api/beneficiaries/{beneficiaryId} ─────────────────────────

    @Test
    @DisplayName("BENE-9: delete beneficiary returns 204 no content")
    void deleteBeneficiary_204() throws Exception {
        Mockito.doNothing().when(beneficiaryService).deleteBeneficiary(1L);
        mockMvc.perform(delete("/api/beneficiaries/1"))
                .andExpect(status().isNoContent());
    }

    @Test
    @DisplayName("BENE-10: delete non-existent beneficiary propagates exception")
    void deleteBeneficiary_notFound_500() throws Exception {
        Mockito.doThrow(new RuntimeException("Not found")).when(beneficiaryService).deleteBeneficiary(999L);
        mockMvc.perform(delete("/api/beneficiaries/999"))
                .andExpect(status().is5xxServerError());
    }
}
