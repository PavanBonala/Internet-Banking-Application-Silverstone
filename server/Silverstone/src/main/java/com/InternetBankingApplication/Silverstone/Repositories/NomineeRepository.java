package com.InternetBankingApplication.Silverstone.Repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.InternetBankingApplication.Silverstone.Entities.Nominee;

@Repository
public interface NomineeRepository extends JpaRepository<Nominee, Long> {

    List<Nominee> findByCustomer_CustomerId(Long customerId);
}