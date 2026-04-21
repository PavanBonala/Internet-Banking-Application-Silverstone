package com.InternetBankingApplication.Silverstone.DTOs;

import java.math.BigDecimal;

import com.InternetBankingApplication.Silverstone.Enums.RewardRedemptionType;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RewardRedemptionCatalogResponseDTO {
    private Long catalogId;
    private String code;
    private String title;
    private RewardRedemptionType redemptionType;
    private Long pointsCost;
    private BigDecimal cashValue;
    private boolean active;
    private boolean requiresStepUpVerification;
    private String partnerName;
    private String description;
    private String termsSummary;
    private Integer displayOrder;
}