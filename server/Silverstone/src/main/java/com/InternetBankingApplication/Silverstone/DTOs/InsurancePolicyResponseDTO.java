package com.InternetBankingApplication.Silverstone.DTOs;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import com.InternetBankingApplication.Silverstone.Enums.InsurancePolicyStatus;
import com.InternetBankingApplication.Silverstone.Enums.InsuranceRiskBand;
import com.InternetBankingApplication.Silverstone.Enums.InsuranceType;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class InsurancePolicyResponseDTO {
    private Long policyId;
    private String policyNumber;
    private Long customerId;
    private Long productId;
    private String productName;
    private InsuranceType insuranceType;
    private Long linkedAccountId;
    private String linkedAccountNumber;
    private BigDecimal coverageAmount;
    private BigDecimal premiumAmount;
    private Integer termMonths;
    private LocalDate startDate;
    private LocalDate endDate;
    private InsurancePolicyStatus status;
    private Integer riskScore;
    private InsuranceRiskBand riskBand;
    private boolean smoker;
    private boolean premiumCollected;
    private BigDecimal totalClaimed;
    private BigDecimal remainingCoverage;
    private String notes;
    private LocalDateTime createdAt;
    private List<InsuranceClaimResponseDTO> claims;
}