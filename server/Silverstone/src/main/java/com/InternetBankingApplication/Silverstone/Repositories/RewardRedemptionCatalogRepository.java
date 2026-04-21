package com.InternetBankingApplication.Silverstone.Repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.InternetBankingApplication.Silverstone.Entities.RewardRedemptionCatalog;

@Repository
public interface RewardRedemptionCatalogRepository extends JpaRepository<RewardRedemptionCatalog, Long> {
    List<RewardRedemptionCatalog> findByActiveTrueOrderByDisplayOrderAscTitleAsc();
    Optional<RewardRedemptionCatalog> findByCodeAndActiveTrue(String code);
}