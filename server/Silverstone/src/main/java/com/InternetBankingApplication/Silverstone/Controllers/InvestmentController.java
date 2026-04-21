package com.InternetBankingApplication.Silverstone.Controllers;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import com.InternetBankingApplication.Silverstone.DTOs.InvestmentBuyRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.InvestmentPortfolioResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.InvestmentQuoteDTO;
import com.InternetBankingApplication.Silverstone.DTOs.InvestmentResponseDTO;
import com.InternetBankingApplication.Silverstone.Services.InvestmentService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/investments")
@RequiredArgsConstructor
@Validated
@Tag(name = "Investment APIs", description = "Buy, sell, quote lookup, and portfolio view")
public class InvestmentController {

    private final InvestmentService investmentService;

    @Operation(summary = "Get live quote for a symbol")
    @GetMapping("/quote/{symbol}")
    public ResponseEntity<InvestmentQuoteDTO> getQuote(@PathVariable String symbol) {
        return ResponseEntity.ok(investmentService.getQuote(symbol));
    }

    @Operation(summary = "Buy an investment")
    @PostMapping("/buy/{customerId}")
    public ResponseEntity<InvestmentResponseDTO> buyInvestment(
            @PathVariable Long customerId,
            @Valid @RequestBody InvestmentBuyRequestDTO request) {
        return ResponseEntity.ok(investmentService.buyInvestment(customerId, request));
    }

    @Operation(summary = "Sell an investment")
    @PostMapping("/sell/{investmentId}")
    public ResponseEntity<InvestmentResponseDTO> sellInvestment(@PathVariable Long investmentId) {
        return ResponseEntity.ok(investmentService.sellInvestment(investmentId));
    }

    @Operation(summary = "Get a customer portfolio")
    @GetMapping("/{customerId}")
    public ResponseEntity<InvestmentPortfolioResponseDTO> getPortfolio(@PathVariable Long customerId) {
        return ResponseEntity.ok(investmentService.getPortfolio(customerId));
    }
}