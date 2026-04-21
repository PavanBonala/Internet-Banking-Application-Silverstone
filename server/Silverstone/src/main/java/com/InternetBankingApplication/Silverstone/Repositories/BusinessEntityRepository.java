package com.InternetBankingApplication.Silverstone.Repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.InternetBankingApplication.Silverstone.Entities.BusinessEntity;

@Repository
public interface BusinessEntityRepository extends JpaRepository<BusinessEntity, Long> {
    List<BusinessEntity> findByCustomer_CustomerIdOrderByBusinessIdDesc(Long customerId);
    Optional<BusinessEntity> findByBusinessIdAndCustomer_CustomerId(Long businessId, Long customerId);
    Optional<BusinessEntity> findByRegistrationNumber(String registrationNumber);
}