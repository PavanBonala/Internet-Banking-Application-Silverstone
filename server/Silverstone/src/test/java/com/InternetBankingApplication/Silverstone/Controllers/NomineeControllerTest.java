package com.InternetBankingApplication.Silverstone.Controllers;

import com.InternetBankingApplication.Silverstone.Config.SecurityConfig;
import com.InternetBankingApplication.Silverstone.DTOs.NomineeRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.NomineeResponseDTO;
import com.InternetBankingApplication.Silverstone.Services.NomineeService;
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

import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(NomineeController.class)
@MockBean(JpaMetamodelMappingContext.class)
@Import(SecurityConfig.class)
@DisplayName("Nominee Controller Tests")
class NomineeControllerTest {

    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;
    @MockBean NomineeService nomineeService;

    private NomineeResponseDTO sampleNominee() {
        NomineeResponseDTO dto = new NomineeResponseDTO();
        dto.setNomineeId(1L);
        dto.setCustomerId(10L);
        dto.setNomineeName("Meena Mehta");
        dto.setRelationship("SPOUSE");
        dto.setContactNumber("9876543211");
        dto.setEmail("meena.mehta@demo.bank");
        dto.setAddress("12 MG Road, Bengaluru");
        return dto;
    }

    private NomineeRequestDTO validRequest() {
        NomineeRequestDTO req = new NomineeRequestDTO();
        req.setNomineeName("Meena Mehta");
        req.setRelationship("SPOUSE");
        req.setContactNumber("9876543211");
        req.setEmail("meena.mehta@demo.bank");
        req.setAddress("12 MG Road, Bengaluru");
        return req;
    }

    // ── POST /api/nominees/{customerId} ───────────────────────────────────

    @Test
    @DisplayName("NOM-1: add nominee with valid request returns 200")
    void addNominee_valid_200() throws Exception {
        Mockito.when(nomineeService.addNominee(eq(10L), any()))
                .thenReturn(sampleNominee());
        mockMvc.perform(post("/api/nominees/10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validRequest())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nomineeId").value(1))
                .andExpect(jsonPath("$.nomineeName").value("Meena Mehta"))
                .andExpect(jsonPath("$.relationship").value("SPOUSE"));
    }

    @Test
    @DisplayName("NOM-2: add nominee for non-existent customer propagates exception")
    void addNominee_customerNotFound_500() throws Exception {
        Mockito.when(nomineeService.addNominee(eq(999L), any()))
                .thenThrow(new RuntimeException("Customer not found"));
        mockMvc.perform(post("/api/nominees/999")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validRequest())))
                .andExpect(status().is5xxServerError());
    }

    @Test
    @DisplayName("NOM-3: add nominee with empty body returns 400")
    void addNominee_emptyBody_400() throws Exception {
        mockMvc.perform(post("/api/nominees/10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest());
    }

    // ── GET /api/nominees/{customerId} ────────────────────────────────────

    @Test
    @DisplayName("NOM-4: get nominees for customer returns 200 with list")
    void getNominees_200() throws Exception {
        Mockito.when(nomineeService.getNominees(10L))
                .thenReturn(List.of(sampleNominee()));
        mockMvc.perform(get("/api/nominees/10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].email").value("meena.mehta@demo.bank"));
    }

    @Test
    @DisplayName("NOM-5: get nominees for customer with none returns empty list")
    void getNominees_empty_200() throws Exception {
        Mockito.when(nomineeService.getNominees(77L)).thenReturn(List.of());
        mockMvc.perform(get("/api/nominees/77"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    // ── PUT /api/nominees/{nomineeId} ─────────────────────────────────────

    @Test
    @DisplayName("NOM-6: update nominee returns 200 with updated data")
    void updateNominee_valid_200() throws Exception {
        NomineeResponseDTO updated = sampleNominee();
        updated.setRelationship("PARENT");
        Mockito.when(nomineeService.updateNominee(eq(1L), any())).thenReturn(updated);
        NomineeRequestDTO req = validRequest();
        req.setRelationship("PARENT");
        mockMvc.perform(put("/api/nominees/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.relationship").value("PARENT"));
    }

    @Test
    @DisplayName("NOM-7: update non-existent nominee propagates exception")
    void updateNominee_notFound_500() throws Exception {
        Mockito.when(nomineeService.updateNominee(eq(999L), any()))
                .thenThrow(new RuntimeException("Nominee not found"));
        mockMvc.perform(put("/api/nominees/999")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validRequest())))
                .andExpect(status().is5xxServerError());
    }

    // ── DELETE /api/nominees/{nomineeId} ──────────────────────────────────

    @Test
    @DisplayName("NOM-8: delete nominee returns 204 no content")
    void deleteNominee_204() throws Exception {
        Mockito.doNothing().when(nomineeService).deleteNominee(1L);
        mockMvc.perform(delete("/api/nominees/1"))
                .andExpect(status().isNoContent());
    }

    @Test
    @DisplayName("NOM-9: delete non-existent nominee propagates exception")
    void deleteNominee_notFound_500() throws Exception {
        Mockito.doThrow(new RuntimeException("Not found")).when(nomineeService).deleteNominee(999L);
        mockMvc.perform(delete("/api/nominees/999"))
                .andExpect(status().is5xxServerError());
    }
}
