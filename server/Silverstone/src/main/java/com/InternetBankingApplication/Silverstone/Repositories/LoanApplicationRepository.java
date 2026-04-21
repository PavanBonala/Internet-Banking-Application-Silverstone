package com.InternetBankingApplication.Silverstone.Repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.InternetBankingApplication.Silverstone.Entities.LoanApplication;
import com.InternetBankingApplication.Silverstone.Enums.LoanStatus;

@Repository
public interface LoanApplicationRepository extends JpaRepository<LoanApplication, Long> {

    List<LoanApplication> findByCustomer_CustomerIdOrderByApplicationDateDesc(Long customerId);

    Optional<LoanApplication> findByLoanIdAndCustomer_CustomerId(Long loanId, Long customerId);

    List<LoanApplication> findByStatus(LoanStatus status);
}