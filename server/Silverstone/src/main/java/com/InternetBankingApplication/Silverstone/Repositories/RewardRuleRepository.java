package com.InternetBankingApplication.Silverstone.Repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.InternetBankingApplication.Silverstone.Entities.RewardRule;
import com.InternetBankingApplication.Silverstone.Enums.RewardSourceType;

@Repository
public interface RewardRuleRepository extends JpaRepository<RewardRule, Long> {
    List<RewardRule> findByActiveTrueOrderByCategoryOrTagAsc();
    Optional<RewardRule> findByCodeAndActiveTrue(String code);
    List<RewardRule> findBySourceTypeAndActiveTrue(RewardSourceType sourceType);
}