package com.InternetBankingApplication.Silverstone.Repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.InternetBankingApplication.Silverstone.Entities.Customer;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, Long> {

    Optional<Customer> findByUser_UserId(Long userId);

    Optional<Customer> findByEmailId(String emailId);

    Optional<Customer> findByPhoneNo(String phoneNo);
}