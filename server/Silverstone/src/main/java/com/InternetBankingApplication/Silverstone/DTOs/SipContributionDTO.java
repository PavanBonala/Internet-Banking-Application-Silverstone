package com.InternetBankingApplication.Silverstone.DTOs;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.InternetBankingApplication.Silverstone.Enums.SipStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SipContributionDTO {

    private Long contributionId;
    private String referenceId;
    private BigDecimal amount;
    private BigDecimal unitsPurchased;
    private BigDecimal pricePerUnit;
    private LocalDate contributionDate;
    private SipStatus status;
    private String remarks;
}