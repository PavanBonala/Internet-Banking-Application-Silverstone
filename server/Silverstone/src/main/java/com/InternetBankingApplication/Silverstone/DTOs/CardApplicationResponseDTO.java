package com.InternetBankingApplication.Silverstone.DTOs;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.InternetBankingApplication.Silverstone.Enums.CardApplicationStatus;
import com.InternetBankingApplication.Silverstone.Enums.CardFamily;
import com.InternetBankingApplication.Silverstone.Enums.CardNetworkBrand;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CardApplicationResponseDTO {
    private Long applicationId;
    private Long customerId;
    private Long productId;
    private String productName;
    private CardFamily cardFamily;
    private CardNetworkBrand networkBrand;
    private String embossName;
    private BigDecimal requestedLimit;
    private BigDecimal initialLoadAmount;
    private CardApplicationStatus status;
    private String decisionReason;
    private BigDecimal approvedLimit;
    private LocalDateTime appliedAt;
    private LocalDateTime reviewedAt;
    private IssuedCardResponseDTO issuedCard;
}