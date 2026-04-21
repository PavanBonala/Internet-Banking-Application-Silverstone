package com.InternetBankingApplication.Silverstone.Repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.InternetBankingApplication.Silverstone.Entities.Beneficiary;

@Repository
public interface BeneficiaryRepository extends JpaRepository<Beneficiary, Long> {

    List<Beneficiary> findByCustomer_CustomerIdOrderByCreatedAtDesc(Long customerId);

    Optional<Beneficiary> findByBeneficiaryIdAndCustomer_CustomerId(Long beneficiaryId, Long customerId);

    boolean existsByCustomer_CustomerIdAndAccountNumber(Long customerId, String accountNumber);
}