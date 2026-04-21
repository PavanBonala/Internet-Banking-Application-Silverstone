package com.InternetBankingApplication.Silverstone.Services;

import java.util.List;

import com.InternetBankingApplication.Silverstone.DTOs.CardApplicationRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.CardApplicationResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.CardProductResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.IssuedCardResponseDTO;

public interface CardService {

    List<CardProductResponseDTO> getCardProducts();

    CardProductResponseDTO getCardProductBySlug(String slug);

    CardApplicationResponseDTO applyForCard(Long customerId, CardApplicationRequestDTO request);

    List<IssuedCardResponseDTO> getIssuedCardsByCustomerId(Long customerId);

    IssuedCardResponseDTO getIssuedCardById(Long cardId);

    IssuedCardResponseDTO activateCard(Long cardId);

    IssuedCardResponseDTO blockCard(Long cardId);

    List<CardApplicationResponseDTO> getCardApplicationsByCustomerId(Long customerId);
}