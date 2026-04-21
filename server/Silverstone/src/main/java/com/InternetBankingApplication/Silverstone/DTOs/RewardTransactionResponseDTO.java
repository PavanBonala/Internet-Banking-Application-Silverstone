package com.InternetBankingApplication.Silverstone.DTOs;

import java.time.LocalDateTime;

import com.InternetBankingApplication.Silverstone.Enums.RewardSourceType;
import com.InternetBankingApplication.Silverstone.Enums.RewardTransactionType;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RewardTransactionResponseDTO {
    private Long rewardTransactionId;
    private Long rewardAccountId;
    private RewardTransactionType transactionType;
    private RewardSourceType sourceType;
    private Long pointsChange;
    private Long remainingPoints;
    private boolean pending;
    private LocalDateTime postedAt;
    private LocalDateTime expiryDate;
    private String description;
    private String sourceReference;
    private String metaReference;
}