package com.InternetBankingApplication.Silverstone.DTOs;

import com.InternetBankingApplication.Silverstone.Enums.RewardSourceType;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RewardEarnRequestDTO {

    @NotNull(message = "Points are required")
    @Min(value = 1, message = "Points must be greater than zero")
    private Long points;

    @NotNull(message = "Source type is required")
    private RewardSourceType sourceType;

    private String categoryOrTag;
    private String sourceReference;
    private String description;
    private boolean pending = false;
}