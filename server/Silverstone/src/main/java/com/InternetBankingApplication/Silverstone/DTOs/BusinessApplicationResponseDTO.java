package com.InternetBankingApplication.Silverstone.DTOs;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.InternetBankingApplication.Silverstone.Enums.BusinessApplicationStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class BusinessApplicationResponseDTO {
    private Long businessApplicationId;
    private Long customerId;
    private String customerName;
    private String businessName;
    private String registrationNumber;
    private String taxId;
    private String industry;
    private BigDecimal monthlyRevenue;
    private Integer employeeCount;
    private Long primaryAccountId;
    private String primaryAccountNumber;
    private BusinessApplicationStatus status;
    private String notes;
    private String reviewNotes;
    private String reviewedBy;
    private LocalDateTime reviewedAt;
    private LocalDateTime approvedAt;
    private LocalDateTime rejectedAt;
}