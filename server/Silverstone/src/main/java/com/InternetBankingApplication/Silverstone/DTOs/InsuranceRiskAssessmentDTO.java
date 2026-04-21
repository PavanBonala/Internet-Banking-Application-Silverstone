package com.InternetBankingApplication.Silverstone.DTOs;

import com.InternetBankingApplication.Silverstone.Enums.InsuranceRiskBand;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class InsuranceRiskAssessmentDTO {
    private Integer riskScore;
    private InsuranceRiskBand riskBand;
    private String decision;
    private String reason;
}