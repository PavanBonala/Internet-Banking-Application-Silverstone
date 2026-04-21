package com.InternetBankingApplication.Silverstone.DTOs;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TravelBookingRequestDTO {

    @NotNull(message = "Offer ID is required")
    private Long offerId;

    @NotNull(message = "Account ID is required")
    private Long accountId;

    private String destination;

    @NotNull(message = "Travel date is required")
    private LocalDate travelDate;

    private LocalDate returnDate;

    @NotNull(message = "Budget is required")
    @Positive(message = "Budget must be greater than zero")
    private BigDecimal budget;

    private String hotelName;
    private String flightNumber;
    private boolean travelProtectionOptIn = false;
    private String notes;
}