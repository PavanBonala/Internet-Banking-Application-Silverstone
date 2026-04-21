package com.InternetBankingApplication.Silverstone.Repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.InternetBankingApplication.Silverstone.Entities.Biller;

@Repository
public interface BillerRepository extends JpaRepository<Biller, Long> {
    List<Biller> findByActiveTrueOrderByNameAsc();
    Optional<Biller> findByCodeAndActiveTrue(String code);
}