package com.InternetBankingApplication.Silverstone.Repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.InternetBankingApplication.Silverstone.Entities.Account;

@Repository
public interface AccountRepository extends JpaRepository<Account, Long> {

    Optional<Account> findByAccountNumber(String accountNumber);

    List<Account> findByCustomer_CustomerId(Long customerId);

    boolean existsByAccountNumber(String accountNumber);
}