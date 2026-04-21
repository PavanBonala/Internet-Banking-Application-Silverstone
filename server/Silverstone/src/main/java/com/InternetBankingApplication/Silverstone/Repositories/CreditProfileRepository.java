package com.InternetBankingApplication.Silverstone.Repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.InternetBankingApplication.Silverstone.Entities.CreditProfile;

@Repository
public interface CreditProfileRepository extends JpaRepository<CreditProfile, Long> {
    Optional<CreditProfile> findByCustomer_CustomerId(Long customerId);
}