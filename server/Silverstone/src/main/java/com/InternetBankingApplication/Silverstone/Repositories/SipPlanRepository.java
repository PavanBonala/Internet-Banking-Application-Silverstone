package com.InternetBankingApplication.Silverstone.Repositories;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.InternetBankingApplication.Silverstone.Entities.SipPlan;
import com.InternetBankingApplication.Silverstone.Enums.SipStatus;

@Repository
public interface SipPlanRepository extends JpaRepository<SipPlan, Long> {

    List<SipPlan> findByCustomer_CustomerIdOrderByCreatedAtDesc(Long customerId);

    List<SipPlan> findByStatusAndNextExecutionDateLessThanEqual(SipStatus status, LocalDate date);
}