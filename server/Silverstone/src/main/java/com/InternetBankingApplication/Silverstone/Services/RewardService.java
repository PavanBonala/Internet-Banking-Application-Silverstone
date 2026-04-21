package com.InternetBankingApplication.Silverstone.Services;

import java.util.List;

import com.InternetBankingApplication.Silverstone.DTOs.RewardAccountResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.RewardEarnRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.RewardRedeemRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.RewardRedemptionCatalogResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.RewardRedemptionResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.RewardRuleResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.RewardTransactionResponseDTO;

public interface RewardService {
    RewardAccountResponseDTO getOrCreateRewardAccount(Long customerId);
    RewardAccountResponseDTO getRewardBalance(Long customerId);
    RewardAccountResponseDTO addRewardPoints(Long customerId, RewardEarnRequestDTO request);
    RewardAccountResponseDTO releasePendingPoints(Long customerId);
    List<RewardTransactionResponseDTO> getRewardHistory(Long customerId);

    List<RewardRedemptionCatalogResponseDTO> getCatalog();
    List<RewardRuleResponseDTO> getRules();
    RewardRedemptionResponseDTO redeemRewards(RewardRedeemRequestDTO request);
    List<RewardRedemptionResponseDTO> getRedemptions(Long customerId);

    void expirePointsJob();
}