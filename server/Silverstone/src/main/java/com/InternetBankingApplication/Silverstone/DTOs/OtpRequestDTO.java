package com.InternetBankingApplication.Silverstone.DTOs;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class OtpRequestDTO {

    @NotNull(message = "User ID is required")
    private Long userId;
}