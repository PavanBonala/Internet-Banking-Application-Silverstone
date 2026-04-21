package com.InternetBankingApplication.Silverstone.DTOs;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import com.InternetBankingApplication.Silverstone.Enums.TravelBookingStatus;
import com.InternetBankingApplication.Silverstone.Enums.TravelCategory;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class TravelBookingResponseDTO {
    private Long bookingId;
    private String bookingNumber;
    private String pnr;
    private Long customerId;
    private Long accountId;
    private String accountNumber;
    private Long offerId;
    private String offerTitle;
    private String destination;
    private TravelCategory category;
    private LocalDate travelDate;
    private LocalDate returnDate;
    private BigDecimal budget;
    private String hotelName;
    private String flightNumber;
    private TravelBookingStatus status;
    private boolean travelProtectionOptIn;
    private String protectionReference;
    private BigDecimal cancellationFee;
    private BigDecimal refundAmount;
    private String notes;
    private String cancellationReason;
    private LocalDateTime bookedAt;
    private LocalDateTime cancelledAt;
}