package com.InternetBankingApplication.Silverstone.DTOs;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class FixedDepositCreateRequestDTO {

    @NotNull(message = "Principal is required")
    @Positive(message = "Principal must be greater than zero")
    private BigDecimal principal;

    @NotNull(message = "Annual interest rate is required")
    @Positive(message = "Annual interest rate must be greater than zero")
    private Double annualInterestRate;

    @NotNull(message = "Tenure days is required")
    @Positive(message = "Tenure days must be greater than zero")
    private Integer tenureDays;

    @NotNull(message = "Source account ID is required")
    private Long sourceAccountId;

    private Boolean autoRenew = false;

    private Integer gracePeriodDays = 10;

    private LocalDate startDate;

    private String notes;
}