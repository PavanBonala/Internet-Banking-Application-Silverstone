package com.InternetBankingApplication.Silverstone.DTOs;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RewardRedeemRequestDTO {

    @NotNull(message = "Customer ID is required")
    private Long customerId;

    @NotNull(message = "Catalog ID is required")
    private Long catalogId;

    @Positive(message = "Quantity must be greater than zero")
    private Integer quantity = 1;

    private Long targetAccountId;
    private boolean stepUpVerified = false;
    private String notes;
}