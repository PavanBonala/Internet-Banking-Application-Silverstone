package com.InternetBankingApplication.Silverstone.DTOs;

import java.math.BigDecimal;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class InvestmentPortfolioResponseDTO {

    private Long customerId;
    private List<InvestmentResponseDTO> holdings;
    private BigDecimal totalInvested;
    private BigDecimal currentValue;
    private BigDecimal gainLoss;
}