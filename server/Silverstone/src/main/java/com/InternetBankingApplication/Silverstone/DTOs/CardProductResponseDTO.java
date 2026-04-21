package com.InternetBankingApplication.Silverstone.DTOs;

import java.math.BigDecimal;

import com.InternetBankingApplication.Silverstone.Enums.CardCategory;
import com.InternetBankingApplication.Silverstone.Enums.CardFamily;
import com.InternetBankingApplication.Silverstone.Enums.CardNetworkBrand;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CardProductResponseDTO {
    private Long productId;
    private String slug;
    private String productName;
    private String shortDescription;
    private CardFamily cardFamily;
    private CardCategory category;
    private CardNetworkBrand networkBrand;
    private boolean creditCheckRequired;
    private boolean linkedAccountRequired;
    private boolean virtualCardEnabled;
    private boolean emiEnabled;
    private boolean forexEnabled;
    private BigDecimal annualFee;
    private BigDecimal joiningFee;
    private BigDecimal defaultCreditLimit;
    private BigDecimal maxCreditLimit;
    private Integer minCreditScore;
    private String benefitsSummary;
}