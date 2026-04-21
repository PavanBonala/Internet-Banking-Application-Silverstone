package com.InternetBankingApplication.Silverstone.Controllers;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import com.InternetBankingApplication.Silverstone.DTOs.CardApplicationRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.CardApplicationResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.CardProductResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.IssuedCardResponseDTO;
import com.InternetBankingApplication.Silverstone.Services.CardService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/cards")
@RequiredArgsConstructor
@Validated
@Tag(name = "Card APIs", description = "Card catalog, applications, activation, and blocking")
public class CardController {

    private final CardService cardService;

    @Operation(summary = "Get all card products")
    @GetMapping("/products")
    public ResponseEntity<List<CardProductResponseDTO>> getCardProducts() {
        return ResponseEntity.ok(cardService.getCardProducts());
    }

    @Operation(summary = "Get a card product by slug")
    @GetMapping("/products/{slug}")
    public ResponseEntity<CardProductResponseDTO> getCardProductBySlug(@PathVariable String slug) {
        return ResponseEntity.ok(cardService.getCardProductBySlug(slug));
    }

    @Operation(summary = "Apply for a card")
    @PostMapping("/apply/{customerId}")
    public ResponseEntity<CardApplicationResponseDTO> applyForCard(
            @PathVariable Long customerId,
            @RequestBody CardApplicationRequestDTO request) {
        return ResponseEntity.ok(cardService.applyForCard(customerId, request));
    }

    @Operation(summary = "Get issued cards by customer")
    @GetMapping("/{customerId}")
    public ResponseEntity<List<IssuedCardResponseDTO>> getIssuedCardsByCustomerId(@PathVariable Long customerId) {
        return ResponseEntity.ok(cardService.getIssuedCardsByCustomerId(customerId));
    }

    @Operation(summary = "Get an issued card by ID")
    @GetMapping("/issued/{cardId}")
    public ResponseEntity<IssuedCardResponseDTO> getIssuedCardById(@PathVariable Long cardId) {
        return ResponseEntity.ok(cardService.getIssuedCardById(cardId));
    }

    @Operation(summary = "Activate a card")
    @PostMapping("/{cardId}/activate")
    public ResponseEntity<IssuedCardResponseDTO> activateCard(@PathVariable Long cardId) {
        return ResponseEntity.ok(cardService.activateCard(cardId));
    }

    @Operation(summary = "Block a card")
    @PostMapping("/{cardId}/block")
    public ResponseEntity<IssuedCardResponseDTO> blockCard(@PathVariable Long cardId) {
        return ResponseEntity.ok(cardService.blockCard(cardId));
    }

    @Operation(summary = "Get card applications by customer")
    @GetMapping("/applications/{customerId}")
    public ResponseEntity<List<CardApplicationResponseDTO>> getCardApplicationsByCustomerId(@PathVariable Long customerId) {
        return ResponseEntity.ok(cardService.getCardApplicationsByCustomerId(customerId));
    }
}