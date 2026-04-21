package com.InternetBankingApplication.Silverstone.Repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.InternetBankingApplication.Silverstone.Entities.RewardRedemption;

@Repository
public interface RewardRedemptionRepository extends JpaRepository<RewardRedemption, Long> {
    List<RewardRedemption> findByRewardAccount_Customer_CustomerIdOrderByRequestedAtDesc(Long customerId);
}