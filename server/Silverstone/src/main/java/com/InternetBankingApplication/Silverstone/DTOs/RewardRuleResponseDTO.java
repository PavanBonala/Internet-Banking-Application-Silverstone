package com.InternetBankingApplication.Silverstone.DTOs;

import java.math.BigDecimal;

import com.InternetBankingApplication.Silverstone.Enums.RewardSourceType;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RewardRuleResponseDTO {
    private Long rewardRuleId;
    private String code;
    private String categoryOrTag;
    private RewardSourceType sourceType;
    private BigDecimal multiplier;
    private boolean active;
    private String description;
}