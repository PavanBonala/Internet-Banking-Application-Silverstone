package com.InternetBankingApplication.Silverstone.DTOs;

import com.InternetBankingApplication.Silverstone.Enums.RewardTier;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RewardAccountResponseDTO {
    private Long rewardAccountId;
    private Long customerId;
    private Long availablePoints;
    private Long pendingPoints;
    private Long lifetimeEarnedPoints;
    private RewardTier tier;
    private boolean active;
}