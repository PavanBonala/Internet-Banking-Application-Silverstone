package com.InternetBankingApplication.Silverstone.Repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.InternetBankingApplication.Silverstone.Entities.IssuedCard;

@Repository
public interface IssuedCardRepository extends JpaRepository<IssuedCard, Long> {
    List<IssuedCard> findByCustomer_CustomerIdOrderByIssuedAtDesc(Long customerId);
    Optional<IssuedCard> findByCardIdAndCustomer_CustomerId(Long cardId, Long customerId);
}