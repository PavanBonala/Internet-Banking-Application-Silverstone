package com.InternetBankingApplication.Silverstone.DTOs;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.InternetBankingApplication.Silverstone.Enums.RewardRedemptionStatus;
import com.InternetBankingApplication.Silverstone.Enums.RewardRedemptionType;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RewardRedemptionResponseDTO {
    private Long redemptionId;
    private String redemptionNumber;
    private Long customerId;
    private Long catalogId;
    private String catalogTitle;
    private RewardRedemptionType redemptionType;
    private Long pointsSpent;
    private BigDecimal cashValue;
    private RewardRedemptionStatus status;
    private boolean stepUpVerified;
    private Long targetAccountId;
    private String targetAccountNumber;
    private LocalDateTime requestedAt;
    private LocalDateTime completedAt;
    private String notes;
    private String fulfillmentReference;
}