package com.InternetBankingApplication.Silverstone.Repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.InternetBankingApplication.Silverstone.Entities.AdminLedgerEvent;

@Repository
public interface AdminLedgerEventRepository extends JpaRepository<AdminLedgerEvent, Long> {
    List<AdminLedgerEvent> findByOrderByEventAtDesc();
}