package com.InternetBankingApplication.Silverstone.Repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.InternetBankingApplication.Silverstone.Entities.BusinessApplication;

@Repository
public interface BusinessApplicationRepository extends JpaRepository<BusinessApplication, Long> {
    List<BusinessApplication> findByCustomer_CustomerIdOrderByBusinessApplicationIdDesc(Long customerId);
    Optional<BusinessApplication> findTopByCustomer_CustomerIdAndRegistrationNumberOrderByBusinessApplicationIdDesc(Long customerId, String registrationNumber);
    Optional<BusinessApplication> findByBusinessApplicationIdAndCustomer_CustomerId(Long businessApplicationId, Long customerId);
}