package com.InternetBankingApplication.Silverstone.Repositories;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.InternetBankingApplication.Silverstone.Entities.RewardTransaction;
import com.InternetBankingApplication.Silverstone.Enums.RewardTransactionType;

@Repository
public interface RewardTransactionRepository extends JpaRepository<RewardTransaction, Long> {
    List<RewardTransaction> findByRewardAccount_RewardAccountIdOrderByPostedAtDesc(Long rewardAccountId);
    List<RewardTransaction> findByRewardAccount_RewardAccountIdAndTransactionTypeAndRemainingPointsGreaterThanOrderByPostedAtAsc(
            Long rewardAccountId,
            RewardTransactionType transactionType,
            Long remainingPoints
    );
    List<RewardTransaction> findByRewardAccount_RewardAccountIdAndExpiryDateBeforeAndRemainingPointsGreaterThanOrderByPostedAtAsc(
            Long rewardAccountId,
            LocalDateTime expiryDate,
            Long remainingPoints
    );
}