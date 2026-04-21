package com.InternetBankingApplication.Silverstone.Repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.InternetBankingApplication.Silverstone.Entities.SipContribution;

@Repository
public interface SipContributionRepository extends JpaRepository<SipContribution, Long> {

    List<SipContribution> findBySipPlan_SipIdOrderByContributionDateDesc(Long sipId);
}