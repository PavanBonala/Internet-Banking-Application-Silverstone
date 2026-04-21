package com.InternetBankingApplication.Silverstone.DTOs;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CustomerRegistrationResponseDTO {

    private String message;
    private boolean success;
    private Long userId;
    private Long customerId;
}