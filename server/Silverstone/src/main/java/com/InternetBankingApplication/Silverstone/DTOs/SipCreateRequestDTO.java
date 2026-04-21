package com.InternetBankingApplication.Silverstone.DTOs;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.InternetBankingApplication.Silverstone.Enums.InvestmentType;
import com.InternetBankingApplication.Silverstone.Enums.SipFrequency;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SipCreateRequestDTO {

    @NotBlank(message = "Fund name is required")
    private String fundName;

    @NotBlank(message = "Symbol is required")
    private String symbol;

    @NotNull(message = "Investment type is required")
    private InvestmentType investmentType;

    @NotNull(message = "Amount is required")
    @Positive(message = "Amount must be greater than zero")
    private BigDecimal amount;

    @NotNull(message = "Frequency is required")
    private SipFrequency frequency;

    @NotNull(message = "Tenure months is required")
    @Positive(message = "Tenure must be greater than zero")
    private Integer tenureMonths;

    @NotNull(message = "Source account ID is required")
    private Long sourceAccountId;

    private BigDecimal referencePrice;

    private LocalDate startDate;

    private String notes;
}