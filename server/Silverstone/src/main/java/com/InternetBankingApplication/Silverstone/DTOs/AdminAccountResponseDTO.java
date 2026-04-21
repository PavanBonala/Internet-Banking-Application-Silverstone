package com.InternetBankingApplication.Silverstone.DTOs;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AdminAccountResponseDTO {
    private Long accountId;
    private String accountNumber;
    private Long customerId;
    private String customerName;
    private String accountType;
    private String status;
    private BigDecimal balance;
    private String locationType;
    private LocalDateTime createdDate;
}