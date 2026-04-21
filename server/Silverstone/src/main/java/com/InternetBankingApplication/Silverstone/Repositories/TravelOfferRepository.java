package com.InternetBankingApplication.Silverstone.Repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.InternetBankingApplication.Silverstone.Entities.TravelOffer;

@Repository
public interface TravelOfferRepository extends JpaRepository<TravelOffer, Long> {
    List<TravelOffer> findByActiveTrueOrderByFeaturedDescTitleAsc();
    Optional<TravelOffer> findByCodeAndActiveTrue(String code);
}