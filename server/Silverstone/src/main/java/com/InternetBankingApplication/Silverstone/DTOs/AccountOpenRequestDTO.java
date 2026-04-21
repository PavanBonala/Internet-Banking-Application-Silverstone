package com.InternetBankingApplication.Silverstone.DTOs;

import com.InternetBankingApplication.Silverstone.Enums.AccountLocationType;
import com.InternetBankingApplication.Silverstone.Enums.AccountType;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class AccountOpenRequestDTO {

    @NotNull(message = "Customer ID is required")
    private Long customerId;

    @NotNull(message = "Account type is required")
    private AccountType accountType;

    private BigDecimal initialDeposit = BigDecimal.ZERO;

    private AccountLocationType locationType;
}