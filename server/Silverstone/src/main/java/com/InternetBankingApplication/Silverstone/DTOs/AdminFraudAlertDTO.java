package com.InternetBankingApplication.Silverstone.DTOs;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AdminFraudAlertDTO {
    private Long fraudAlertId;
    private String referenceKey;
    private String alertType;
    private String severity;
    private String status;
    private String summary;
    private Long customerId;
    private String customerName;
    private String accountNumber;
    private String moduleName;
    private String source;
    private Double riskScore;
    private String resolvedBy;
    private LocalDateTime resolvedAt;
    private LocalDateTime createdAt;
    private String notes;
}