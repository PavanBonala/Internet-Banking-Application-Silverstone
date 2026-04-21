package com.InternetBankingApplication.Silverstone.DTOs;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import com.InternetBankingApplication.Silverstone.Enums.InvestmentType;
import com.InternetBankingApplication.Silverstone.Enums.SipFrequency;
import com.InternetBankingApplication.Silverstone.Enums.SipStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SipResponseDTO {

    private Long sipId;
    private Long customerId;
    private String fundName;
    private String symbol;
    private InvestmentType investmentType;
    private BigDecimal amount;
    private SipFrequency frequency;
    private Integer tenureMonths;
    private SipStatus status;
    private LocalDate startDate;
    private LocalDate nextExecutionDate;
    private LocalDate endDate;
    private Integer executedInstallments;
    private BigDecimal totalContributed;
    private BigDecimal referencePrice;
    private Long sourceAccountId;
    private BigDecimal currentValue;
    private BigDecimal gainLoss;
    private String notes;
    private List<SipContributionDTO> contributions;
}