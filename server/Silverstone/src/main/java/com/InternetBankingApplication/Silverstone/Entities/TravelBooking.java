package com.InternetBankingApplication.Silverstone.Entities;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import com.InternetBankingApplication.Silverstone.Enums.TravelBookingStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "travel_bookings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class TravelBooking extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long bookingId;

    @Column(nullable = false, unique = true)
    private String bookingNumber;

    @Column(nullable = false, unique = true)
    private String pnr;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "account_id", nullable = false)
    private Account account;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "offer_id", nullable = false)
    private TravelOffer offer;

    @Column(nullable = false)
    private String destination;

    @Column(nullable = false)
    private LocalDate travelDate;

    private LocalDate returnDate;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal budget;

    @Column(length = 500)
    private String hotelName;

    @Column(length = 255)
    private String flightNumber;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TravelBookingStatus status = TravelBookingStatus.CONFIRMED;

    @Column(nullable = false)
    private boolean travelProtectionOptIn = false;

    @Column(length = 255)
    private String protectionReference;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal cancellationFee = BigDecimal.ZERO;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal refundAmount = BigDecimal.ZERO;

    @Column(length = 1000)
    private String notes;

    @Column(length = 1000)
    private String cancellationReason;

    @Column(nullable = false)
    private LocalDateTime bookedAt = LocalDateTime.now();

    private LocalDateTime cancelledAt;
}