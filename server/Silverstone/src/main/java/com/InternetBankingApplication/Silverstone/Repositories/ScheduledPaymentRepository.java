package com.InternetBankingApplication.Silverstone.Repositories;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.InternetBankingApplication.Silverstone.Entities.ScheduledPayment;
import com.InternetBankingApplication.Silverstone.Enums.ScheduledPaymentStatus;

@Repository
public interface ScheduledPaymentRepository extends JpaRepository<ScheduledPayment, Long> {
    List<ScheduledPayment> findByCustomer_CustomerIdOrderByNextExecutionDateAsc(Long customerId);
    List<ScheduledPayment> findByStatusAndNextExecutionDateLessThanEqual(ScheduledPaymentStatus status, LocalDate date);
    List<ScheduledPayment> findByStatusAndAutoPayTrueAndNextExecutionDateLessThanEqual(ScheduledPaymentStatus status, LocalDate date);
}