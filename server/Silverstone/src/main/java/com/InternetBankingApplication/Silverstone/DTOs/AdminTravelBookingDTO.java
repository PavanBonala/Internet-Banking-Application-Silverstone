package com.InternetBankingApplication.Silverstone.DTOs;

import com.InternetBankingApplication.Silverstone.Enums.TravelBookingStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AdminTravelBookingDTO {
    private Long bookingId;
    private String bookingNumber;
    private String pnr;
    private Long customerId;
    private String customerName;
    private String customerEmail;
    private String offerTitle;
    private String destination;
    private String category;
    private LocalDate travelDate;
    private LocalDate returnDate;
    private BigDecimal budget;
    private TravelBookingStatus status;
    private boolean travelProtectionOptIn;
    private BigDecimal refundAmount;
    private BigDecimal cancellationFee;
    private LocalDateTime bookedAt;
    private LocalDateTime cancelledAt;
}
