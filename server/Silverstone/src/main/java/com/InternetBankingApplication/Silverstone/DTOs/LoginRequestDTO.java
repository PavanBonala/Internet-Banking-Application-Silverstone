package com.InternetBankingApplication.Silverstone.DTOs;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class LoginRequestDTO {

    @NotNull(message = "User ID is required")
    private Long userId;

    @NotNull(message = "Password is required")
    private String password;
}