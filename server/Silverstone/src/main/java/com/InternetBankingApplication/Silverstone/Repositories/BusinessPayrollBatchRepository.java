package com.InternetBankingApplication.Silverstone.Repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.InternetBankingApplication.Silverstone.Entities.BusinessPayrollBatch;

@Repository
public interface BusinessPayrollBatchRepository extends JpaRepository<BusinessPayrollBatch, Long> {
    List<BusinessPayrollBatch> findByBusiness_BusinessIdOrderByPayrollDateDesc(Long businessId);
}