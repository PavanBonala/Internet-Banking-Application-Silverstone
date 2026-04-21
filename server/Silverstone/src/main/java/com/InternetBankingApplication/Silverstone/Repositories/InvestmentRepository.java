package com.InternetBankingApplication.Silverstone.Repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.InternetBankingApplication.Silverstone.Entities.Investment;
import com.InternetBankingApplication.Silverstone.Enums.InvestmentStatus;

@Repository
public interface InvestmentRepository extends JpaRepository<Investment, Long> {

    List<Investment> findByCustomer_CustomerIdOrderByPurchaseDateDesc(Long customerId);

    List<Investment> findByCustomer_CustomerIdAndStatusOrderByPurchaseDateDesc(Long customerId, InvestmentStatus status);

    Optional<Investment> findByInvestmentIdAndCustomer_CustomerId(Long investmentId, Long customerId);
}