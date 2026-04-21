package com.InternetBankingApplication.Silverstone.Repositories;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.InternetBankingApplication.Silverstone.Entities.FixedDeposit;
import com.InternetBankingApplication.Silverstone.Enums.FixedDepositStatus;

@Repository
public interface FixedDepositRepository extends JpaRepository<FixedDeposit, Long> {

    List<FixedDeposit> findByCustomer_CustomerIdOrderByStartDateDesc(Long customerId);

    Optional<FixedDeposit> findByFdIdAndCustomer_CustomerId(Long fdId, Long customerId);

    boolean existsByFdNumber(String fdNumber);

    List<FixedDeposit> findByStatusAndMaturityDateLessThanEqual(FixedDepositStatus status, LocalDate date);

    List<FixedDeposit> findByStatusAndMaturityDateLessThanEqualAndGracePeriodDaysGreaterThanEqual(
            FixedDepositStatus status,
            LocalDate date,
            Integer gracePeriodDays
    );
}