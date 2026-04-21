package com.InternetBankingApplication.Silverstone.DTOs;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import com.InternetBankingApplication.Silverstone.Enums.InvestmentStatus;
import com.InternetBankingApplication.Silverstone.Enums.InvestmentType;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class InvestmentResponseDTO {

    private Long investmentId;
    private Long customerId;
    private String assetName;
    private String symbol;
    private InvestmentType investmentType;
    private BigDecimal quantity;
    private BigDecimal purchasePrice;
    private BigDecimal currentPrice;
    private BigDecimal investedAmount;
    private BigDecimal currentValue;
    private BigDecimal gainLoss;
    private InvestmentStatus status;
    private LocalDate purchaseDate;
    private LocalDate saleDate;
    private String notes;
}