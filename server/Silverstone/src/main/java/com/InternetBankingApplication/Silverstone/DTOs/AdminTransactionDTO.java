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
public class AdminTransactionDTO {
    private Long eventId;
    private String referenceNumber;
    private String eventType;
    private String sourceModule;
    private String direction;
    private BigDecimal amount;
    private Long customerId;
    private String customerName;
    private String accountNumber;
    private String status;
    private String description;
    private LocalDateTime eventAt;
}