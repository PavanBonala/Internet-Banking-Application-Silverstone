package com.InternetBankingApplication.Silverstone.Entities;

import java.math.BigDecimal;

import com.InternetBankingApplication.Silverstone.Enums.TravelCategory;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "travel_offers")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class TravelOffer extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long offerId;

    @Column(nullable = false, unique = true)
    private String code;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String destination;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TravelCategory category;

    @Column(nullable = false, length = 2000)
    private String description;

    @Column(nullable = false, length = 2000)
    private String benefitsSummary;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal recommendedBudget = BigDecimal.ZERO;

    @Column(nullable = false)
    private boolean hotelIncluded = true;

    @Column(nullable = false)
    private boolean flightIncluded = true;

    @Column(nullable = false)
    private boolean protectionEligible = true;

    @Column(nullable = false)
    private boolean loungeEligible = false;

    @Column(nullable = false)
    private boolean featured = false;

    @Column(nullable = false)
    private boolean active = true;
}