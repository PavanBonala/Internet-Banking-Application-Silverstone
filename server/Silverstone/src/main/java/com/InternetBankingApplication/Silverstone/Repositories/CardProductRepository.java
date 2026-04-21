package com.InternetBankingApplication.Silverstone.Repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.InternetBankingApplication.Silverstone.Entities.CardProduct;

@Repository
public interface CardProductRepository extends JpaRepository<CardProduct, Long> {
    List<CardProduct> findByActiveTrueOrderByProductNameAsc();
    Optional<CardProduct> findBySlugAndActiveTrue(String slug);
}