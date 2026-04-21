package com.InternetBankingApplication.Silverstone.Controllers;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import com.InternetBankingApplication.Silverstone.DTOs.TravelBookingRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.TravelBookingResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.TravelCancellationRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.TravelOfferResponseDTO;
import com.InternetBankingApplication.Silverstone.Services.TravelService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/travel")
@RequiredArgsConstructor
@Validated
@Tag(name = "Travel APIs", description = "Browse travel offers, book trips, and manage bookings")
public class TravelController {

    private final TravelService travelService;

    @Operation(summary = "Get all travel offers")
    @GetMapping("/offers")
    public ResponseEntity<List<TravelOfferResponseDTO>> getOffers() {
        return ResponseEntity.ok(travelService.getOffers());
    }

    @Operation(summary = "Get a travel offer by code")
    @GetMapping("/offers/{code}")
    public ResponseEntity<TravelOfferResponseDTO> getOfferByCode(@PathVariable String code) {
        return ResponseEntity.ok(travelService.getOfferByCode(code));
    }

    @Operation(summary = "Book a travel package")
    @PostMapping("/{customerId}")
    public ResponseEntity<TravelBookingResponseDTO> bookTravel(
            @PathVariable Long customerId,
            @Valid @RequestBody TravelBookingRequestDTO request) {
        return ResponseEntity.ok(travelService.bookTravel(customerId, request));
    }

    @Operation(summary = "Get all bookings for a customer")
    @GetMapping("/{customerId}")
    public ResponseEntity<List<TravelBookingResponseDTO>> getBookingsByCustomer(@PathVariable Long customerId) {
        return ResponseEntity.ok(travelService.getBookingsByCustomerId(customerId));
    }

    @Operation(summary = "Get a specific booking by ID")
    @GetMapping("/booking/{bookingId}")
    public ResponseEntity<TravelBookingResponseDTO> getBookingById(
            @PathVariable Long bookingId,
            @RequestParam Long customerId) {
        return ResponseEntity.ok(travelService.getBookingById(bookingId, customerId));
    }

    @Operation(summary = "Cancel a booking")
    @PostMapping("/{bookingId}/cancel")
    public ResponseEntity<TravelBookingResponseDTO> cancelBooking(
            @PathVariable Long bookingId,
            @RequestParam Long customerId,
            @RequestBody(required = false) TravelCancellationRequestDTO request) {
        TravelCancellationRequestDTO req = request != null ? request : new TravelCancellationRequestDTO();
        return ResponseEntity.ok(travelService.cancelBooking(bookingId, customerId, req));
    }
}
