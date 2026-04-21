package com.InternetBankingApplication.Silverstone.Repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.InternetBankingApplication.Silverstone.Entities.InsurancePolicy;

@Repository
public interface InsurancePolicyRepository extends JpaRepository<InsurancePolicy, Long> {
    List<InsurancePolicy> findByCustomer_CustomerIdOrderByCreatedAtDesc(Long customerId);
    Optional<InsurancePolicy> findByPolicyIdAndCustomer_CustomerId(Long policyId, Long customerId);
}