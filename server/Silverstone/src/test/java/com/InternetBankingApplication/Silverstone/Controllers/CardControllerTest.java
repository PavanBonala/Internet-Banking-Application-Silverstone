package com.InternetBankingApplication.Silverstone.Controllers;

import com.InternetBankingApplication.Silverstone.DTOs.*;
import com.InternetBankingApplication.Silverstone.Enums.CardApplicationStatus;
import com.InternetBankingApplication.Silverstone.Enums.CardFamily;
import com.InternetBankingApplication.Silverstone.Enums.CardNetworkBrand;
import com.InternetBankingApplication.Silverstone.Services.CardService;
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
 * CardController - 10 test cases covering all 8 endpoints.
 */
@WebMvcTest(CardController.class)
@MockBean(JpaMetamodelMappingContext.class)
@Import(SecurityConfig.class)
@DisplayName("Card Controller Tests")
class CardControllerTest {

    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;
    @MockBean  CardService cardService;

    private CardProductResponseDTO sampleProduct() {
        CardProductResponseDTO p = new CardProductResponseDTO();
        p.setProductId(1L);
        p.setSlug("platinum-visa");
        p.setProductName("Platinum Visa");
        p.setCardFamily(CardFamily.CREDIT);
        p.setNetworkBrand(CardNetworkBrand.VISA);
        p.setAnnualFee(new BigDecimal("999.00"));
        return p;
    }

    private CardApplicationResponseDTO sampleApplication() {
        CardApplicationResponseDTO a = new CardApplicationResponseDTO();
        a.setApplicationId(1L);
        a.setCustomerId(1L);
        a.setProductName("Platinum Visa");
        a.setStatus(CardApplicationStatus.APPROVED);
        return a;
    }

    private IssuedCardResponseDTO sampleIssuedCard() {
        IssuedCardResponseDTO c = new IssuedCardResponseDTO();
        c.setCardId(1L);
        c.setCustomerId(1L);
        return c;
    }

    // GET /api/cards/products

    @Test @DisplayName("CARD-1: get card products returns list")
    void getCardProducts_200() throws Exception {
        Mockito.when(cardService.getCardProducts()).thenReturn(List.of(sampleProduct()));
        mockMvc.perform(get("/api/cards/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].slug").value("platinum-visa"));
    }

    // GET /api/cards/products/{slug}

    @Test @DisplayName("CARD-2: get product by slug returns productName")
    void getCardProductBySlug_found_200() throws Exception {
        Mockito.when(cardService.getCardProductBySlug("platinum-visa")).thenReturn(sampleProduct());
        mockMvc.perform(get("/api/cards/products/platinum-visa"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.productName").value("Platinum Visa"));
    }

    @Test @DisplayName("CARD-3: unknown slug - service throws, 500")
    void getCardProductBySlug_notFound_500() throws Exception {
        Mockito.when(cardService.getCardProductBySlug("unknown-card")).thenThrow(new RuntimeException("Card product not found"));
        mockMvc.perform(get("/api/cards/products/unknown-card"))
                .andExpect(status().is5xxServerError());
    }

    // POST /api/cards/apply/{customerId}

    @Test @DisplayName("CARD-4: valid card application returns APPROVED status")
    void applyForCard_valid_200() throws Exception {
        CardApplicationRequestDTO req = new CardApplicationRequestDTO();
        req.setProductId(1L);
        req.setEmbossName("JOHN DOE");
        Mockito.when(cardService.applyForCard(eq(1L), any())).thenReturn(sampleApplication());
        mockMvc.perform(post("/api/cards/apply/1").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"));
    }

    // GET /api/cards/{customerId}

    @Test @DisplayName("CARD-5: get issued cards for customer returns list")
    void getIssuedCards_200() throws Exception {
        Mockito.when(cardService.getIssuedCardsByCustomerId(1L)).thenReturn(List.of(sampleIssuedCard()));
        mockMvc.perform(get("/api/cards/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
    }

    @Test @DisplayName("CARD-6: get issued cards for customer with no cards returns empty list")
    void getIssuedCards_empty_200() throws Exception {
        Mockito.when(cardService.getIssuedCardsByCustomerId(99L)).thenReturn(List.of());
        mockMvc.perform(get("/api/cards/99"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    // GET /api/cards/issued/{cardId}

    @Test @DisplayName("CARD-7: get issued card by ID returns cardId")
    void getIssuedCardById_200() throws Exception {
        Mockito.when(cardService.getIssuedCardById(1L)).thenReturn(sampleIssuedCard());
        mockMvc.perform(get("/api/cards/issued/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cardId").value(1));
    }

    // POST /api/cards/{cardId}/activate

    @Test @DisplayName("CARD-8: activate card returns updated card")
    void activateCard_200() throws Exception {
        IssuedCardResponseDTO activated = sampleIssuedCard();
        Mockito.when(cardService.activateCard(1L)).thenReturn(activated);
        mockMvc.perform(post("/api/cards/1/activate"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cardId").value(1));
    }

    // POST /api/cards/{cardId}/block

    @Test @DisplayName("CARD-9: block card returns 200")
    void blockCard_200() throws Exception {
        IssuedCardResponseDTO blocked = sampleIssuedCard();
        Mockito.when(cardService.blockCard(1L)).thenReturn(blocked);
        mockMvc.perform(post("/api/cards/1/block"))
                .andExpect(status().isOk());
    }

    // GET /api/cards/applications/{customerId}

    @Test @DisplayName("CARD-10: get card applications for customer returns list")
    void getCardApplicationsByCustomer_200() throws Exception {
        Mockito.when(cardService.getCardApplicationsByCustomerId(1L)).thenReturn(List.of(sampleApplication()));
        mockMvc.perform(get("/api/cards/applications/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
    }
}
