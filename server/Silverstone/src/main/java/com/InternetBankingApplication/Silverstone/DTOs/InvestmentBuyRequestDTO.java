package com.InternetBankingApplication.Silverstone.DTOs;

import java.math.BigDecimal;

import com.InternetBankingApplication.Silverstone.Enums.InvestmentType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class InvestmentBuyRequestDTO {

    @NotBlank(message = "Asset name is required")
    private String assetName;

    @NotBlank(message = "Symbol is required")
    private String symbol;

    @NotNull(message = "Investment type is required")
    private InvestmentType investmentType;

    @NotNull(message = "Quantity is required")
    @Positive(message = "Quantity must be greater than zero")
    private BigDecimal quantity;

    private BigDecimal purchasePrice;
    private String notes;
}