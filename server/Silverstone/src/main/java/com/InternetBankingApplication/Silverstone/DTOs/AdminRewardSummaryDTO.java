package com.InternetBankingApplication.Silverstone.DTOs;

import com.InternetBankingApplication.Silverstone.Enums.RewardTier;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AdminRewardSummaryDTO {
    private Long rewardAccountId;
    private Long customerId;
    private String customerName;
    private String customerEmail;
    private Long availablePoints;
    private Long pendingPoints;
    private Long lifetimeEarnedPoints;
    private RewardTier tier;
    private boolean active;
    private LocalDateTime lastActivityAt;
}
