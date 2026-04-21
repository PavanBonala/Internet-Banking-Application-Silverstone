package com.InternetBankingApplication.Silverstone.DTOs;

import java.math.BigDecimal;

import com.InternetBankingApplication.Silverstone.Enums.InsuranceType;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class InsuranceProductResponseDTO {
    private Long productId;
    private String code;
    private String productName;
    private InsuranceType insuranceType;
    private String shortDescription;
    private String benefitsSummary;
    private Integer minAge;
    private Integer maxAge;
    private BigDecimal minCoverageAmount;
    private BigDecimal maxCoverageAmount;
    private BigDecimal basePremiumRate;
    private Integer baseRiskScore;
    private boolean requiresLinkedAccount;
    private boolean requiresRiskReview;
}