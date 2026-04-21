package com.InternetBankingApplication.Silverstone.Controllers;

import com.InternetBankingApplication.Silverstone.Config.SecurityConfig;
import com.InternetBankingApplication.Silverstone.DTOs.InvestmentBuyRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.InvestmentPortfolioResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.InvestmentQuoteDTO;
import com.InternetBankingApplication.Silverstone.DTOs.InvestmentResponseDTO;
import com.InternetBankingApplication.Silverstone.Enums.InvestmentStatus;
import com.InternetBankingApplication.Silverstone.Enums.InvestmentType;
import com.InternetBankingApplication.Silverstone.Services.InvestmentService;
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
import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(InvestmentController.class)
@MockBean(JpaMetamodelMappingContext.class)
@Import(SecurityConfig.class)
@DisplayName("Investment Controller Tests")
class InvestmentControllerTest {

    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;
    @MockBean InvestmentService investmentService;

    private InvestmentResponseDTO sampleInvestment() {
        InvestmentResponseDTO dto = new InvestmentResponseDTO();
        dto.setInvestmentId(1L);
        dto.setCustomerId(10L);
        dto.setAssetName("Infosys Limited");
        dto.setSymbol("INFY");
        dto.setInvestmentType(InvestmentType.STOCKS);
        dto.setQuantity(new BigDecimal("10"));
        dto.setPurchasePrice(new BigDecimal("1500.00"));
        dto.setCurrentPrice(new BigDecimal("1620.00"));
        dto.setInvestedAmount(new BigDecimal("15000.00"));
        dto.setCurrentValue(new BigDecimal("16200.00"));
        dto.setGainLoss(new BigDecimal("1200.00"));
        dto.setStatus(InvestmentStatus.ACTIVE);
        dto.setPurchaseDate(LocalDate.now());
        return dto;
    }

    private InvestmentBuyRequestDTO validBuyRequest() {
        InvestmentBuyRequestDTO req = new InvestmentBuyRequestDTO();
        req.setAssetName("Infosys Limited");
        req.setSymbol("INFY");
        req.setInvestmentType(InvestmentType.STOCKS);
        req.setQuantity(new BigDecimal("10"));
        req.setPurchasePrice(new BigDecimal("1500.00"));
        return req;
    }

    // ── GET /api/investments/quote/{symbol} ───────────────────────────────

    @Test
    @DisplayName("INV-1: get quote for valid symbol returns 200 with price")
    void getQuote_valid_200() throws Exception {
        InvestmentQuoteDTO quote = new InvestmentQuoteDTO("INFY", new BigDecimal("1620.50"), "LIVE", LocalDateTime.now());
        Mockito.when(investmentService.getQuote("INFY")).thenReturn(quote);
        mockMvc.perform(get("/api/investments/quote/INFY"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.symbol").value("INFY"))
                .andExpect(jsonPath("$.price").value(1620.50));
    }

    @Test
    @DisplayName("INV-2: get quote for unknown symbol propagates service exception")
    void getQuote_unknownSymbol_500() throws Exception {
        Mockito.when(investmentService.getQuote("INVALID"))
                .thenThrow(new RuntimeException("Symbol not found"));
        mockMvc.perform(get("/api/investments/quote/INVALID"))
                .andExpect(status().is5xxServerError());
    }

    @Test
    @DisplayName("INV-3: get quote for crypto symbol returns 200")
    void getQuote_cryptoSymbol_200() throws Exception {
        InvestmentQuoteDTO quote = new InvestmentQuoteDTO("BTC", new BigDecimal("2800000.00"), "CRYPTO", LocalDateTime.now());
        Mockito.when(investmentService.getQuote("BTC")).thenReturn(quote);
        mockMvc.perform(get("/api/investments/quote/BTC"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.source").value("CRYPTO"));
    }

    // ── POST /api/investments/buy/{customerId} ────────────────────────────

    @Test
    @DisplayName("INV-4: buy investment with valid request returns 200")
    void buyInvestment_valid_200() throws Exception {
        Mockito.when(investmentService.buyInvestment(eq(10L), any()))
                .thenReturn(sampleInvestment());
        mockMvc.perform(post("/api/investments/buy/10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validBuyRequest())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.symbol").value("INFY"))
                .andExpect(jsonPath("$.status").value("ACTIVE"))
                .andExpect(jsonPath("$.gainLoss").value(1200.00));
    }

    @Test
    @DisplayName("INV-5: buy investment with missing symbol returns 400")
    void buyInvestment_missingSymbol_400() throws Exception {
        InvestmentBuyRequestDTO req = validBuyRequest();
        req.setSymbol(null);
        mockMvc.perform(post("/api/investments/buy/10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("INV-6: buy investment with missing asset name returns 400")
    void buyInvestment_missingAssetName_400() throws Exception {
        InvestmentBuyRequestDTO req = validBuyRequest();
        req.setAssetName(null);
        mockMvc.perform(post("/api/investments/buy/10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("INV-7: buy investment with zero quantity returns 400")
    void buyInvestment_zeroQuantity_400() throws Exception {
        InvestmentBuyRequestDTO req = validBuyRequest();
        req.setQuantity(BigDecimal.ZERO);
        mockMvc.perform(post("/api/investments/buy/10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("INV-8: buy ETF investment returns 200")
    void buyInvestment_etf_200() throws Exception {
        InvestmentResponseDTO etfInvestment = sampleInvestment();
        etfInvestment.setInvestmentType(InvestmentType.ETF);
        etfInvestment.setSymbol("NIFTYBEES");
        Mockito.when(investmentService.buyInvestment(eq(10L), any()))
                .thenReturn(etfInvestment);
        InvestmentBuyRequestDTO req = validBuyRequest();
        req.setInvestmentType(InvestmentType.ETF);
        req.setSymbol("NIFTYBEES");
        mockMvc.perform(post("/api/investments/buy/10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.investmentType").value("ETF"));
    }

    // ── POST /api/investments/sell/{investmentId} ─────────────────────────

    @Test
    @DisplayName("INV-9: sell investment returns 200 with SOLD status")
    void sellInvestment_valid_200() throws Exception {
        InvestmentResponseDTO sold = sampleInvestment();
        sold.setStatus(InvestmentStatus.SOLD);
        sold.setSaleDate(LocalDate.now());
        Mockito.when(investmentService.sellInvestment(1L)).thenReturn(sold);
        mockMvc.perform(post("/api/investments/sell/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SOLD"));
    }

    @Test
    @DisplayName("INV-10: sell already-sold investment propagates exception")
    void sellInvestment_alreadySold_500() throws Exception {
        Mockito.when(investmentService.sellInvestment(1L))
                .thenThrow(new RuntimeException("Investment already sold"));
        mockMvc.perform(post("/api/investments/sell/1"))
                .andExpect(status().is5xxServerError());
    }

    // ── GET /api/investments/{customerId} ─────────────────────────────────

    @Test
    @DisplayName("INV-11: get portfolio returns 200 with holdings")
    void getPortfolio_200() throws Exception {
        InvestmentPortfolioResponseDTO portfolio = new InvestmentPortfolioResponseDTO();
        portfolio.setCustomerId(10L);
        portfolio.setTotalInvested(new BigDecimal("15000.00"));
        portfolio.setCurrentValue(new BigDecimal("16200.00"));
        portfolio.setGainLoss(new BigDecimal("1200.00"));
        portfolio.setHoldings(List.of(sampleInvestment()));
        Mockito.when(investmentService.getPortfolio(10L)).thenReturn(portfolio);
        mockMvc.perform(get("/api/investments/10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.customerId").value(10))
                .andExpect(jsonPath("$.holdings.length()").value(1))
                .andExpect(jsonPath("$.gainLoss").value(1200.00));
    }

    @Test
    @DisplayName("INV-12: get portfolio for customer with no investments returns empty holdings")
    void getPortfolio_empty_200() throws Exception {
        InvestmentPortfolioResponseDTO empty = new InvestmentPortfolioResponseDTO();
        empty.setCustomerId(77L);
        empty.setTotalInvested(BigDecimal.ZERO);
        empty.setCurrentValue(BigDecimal.ZERO);
        empty.setGainLoss(BigDecimal.ZERO);
        empty.setHoldings(List.of());
        Mockito.when(investmentService.getPortfolio(77L)).thenReturn(empty);
        mockMvc.perform(get("/api/investments/77"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.holdings.length()").value(0));
    }
}
