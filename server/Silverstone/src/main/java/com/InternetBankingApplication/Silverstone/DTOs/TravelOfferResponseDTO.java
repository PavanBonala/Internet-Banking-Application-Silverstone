package com.InternetBankingApplication.Silverstone.DTOs;

import java.math.BigDecimal;

import com.InternetBankingApplication.Silverstone.Enums.TravelCategory;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class TravelOfferResponseDTO {
    private Long offerId;
    private String code;
    private String title;
    private String destination;
    private TravelCategory category;
    private String description;
    private String benefitsSummary;
    private BigDecimal recommendedBudget;
    private boolean hotelIncluded;
    private boolean flightIncluded;
    private boolean protectionEligible;
    private boolean loungeEligible;
    private boolean featured;
}