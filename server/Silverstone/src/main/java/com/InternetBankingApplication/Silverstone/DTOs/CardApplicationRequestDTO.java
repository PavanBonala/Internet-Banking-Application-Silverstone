package com.InternetBankingApplication.Silverstone.DTOs;

import java.math.BigDecimal;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CardApplicationRequestDTO {

    @NotNull(message = "Product ID is required")
    private Long productId;

    private Long linkedAccountId;

    private BigDecimal requestedLimit;

    private BigDecimal initialLoadAmount;

    @NotBlank(message = "Emboss name is required")
    private String embossName;

    private Boolean virtualCard;
}