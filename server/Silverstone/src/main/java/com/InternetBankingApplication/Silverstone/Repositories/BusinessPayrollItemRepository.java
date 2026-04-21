package com.InternetBankingApplication.Silverstone.Repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.InternetBankingApplication.Silverstone.Entities.BusinessPayrollItem;

@Repository
public interface BusinessPayrollItemRepository extends JpaRepository<BusinessPayrollItem, Long> {
    List<BusinessPayrollItem> findByBatch_PayrollBatchIdOrderByPayrollItemIdAsc(Long payrollBatchId);
}