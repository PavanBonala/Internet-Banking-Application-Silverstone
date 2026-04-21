package com.InternetBankingApplication.Silverstone.DTOs;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.InternetBankingApplication.Silverstone.Enums.CardCategory;
import com.InternetBankingApplication.Silverstone.Enums.CardFamily;
import com.InternetBankingApplication.Silverstone.Enums.CardNetworkBrand;
import com.InternetBankingApplication.Silverstone.Enums.IssuedCardStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class IssuedCardResponseDTO {
    private Long cardId;
    private Long customerId;
    private Long productId;
    private Long applicationId;
    private String productName;
    private String slug;
    private String cardToken;
    private String cardNumberMasked;
    private String last4Digits;
    private String embossName;
    private CardFamily cardFamily;
    private CardCategory category;
    private CardNetworkBrand networkBrand;
    private IssuedCardStatus status;
    private Integer expiryMonth;
    private Integer expiryYear;
    private BigDecimal creditLimit;
    private BigDecimal outstandingBalance;
    private BigDecimal availableLimit;
    private boolean virtualCard;
    private boolean locked;
    private LocalDate activatedAt;
    private LocalDate blockedAt;
    private LocalDate replacedAt;
}