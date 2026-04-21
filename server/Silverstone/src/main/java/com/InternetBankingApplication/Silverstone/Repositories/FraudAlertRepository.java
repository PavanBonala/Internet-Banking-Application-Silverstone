package com.InternetBankingApplication.Silverstone.Repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.InternetBankingApplication.Silverstone.Entities.FraudAlert;

@Repository
public interface FraudAlertRepository extends JpaRepository<FraudAlert, Long> {
    List<FraudAlert> findByOrderByCreatedAtDesc();
    List<FraudAlert> findByStatusOrderByCreatedAtDesc(String status);
    Optional<FraudAlert> findByReferenceKey(String referenceKey);
}