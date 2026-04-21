package com.InternetBankingApplication.Silverstone.DTOs;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.InternetBankingApplication.Silverstone.Enums.InsuranceClaimStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class InsuranceClaimResponseDTO {
    private Long claimId;
    private Long policyId;
    private String claimNumber;
    private BigDecimal claimAmount;
    private String claimReason;
    private String evidenceReference;
    private InsuranceClaimStatus status;
    private BigDecimal payoutAmount;
    private String remarks;
    private LocalDateTime submittedAt;
    private LocalDateTime reviewedAt;
    private LocalDateTime paidAt;
}