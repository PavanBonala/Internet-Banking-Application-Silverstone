package com.InternetBankingApplication.Silverstone.DTOs;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.InternetBankingApplication.Silverstone.Enums.FixedDepositStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class FixedDepositResponseDTO {

    private Long fdId;
    private String fdNumber;
    private Long customerId;
    private Long sourceAccountId;
    private String sourceAccountNumber;

    private BigDecimal principal;
    private Double annualInterestRate;
    private Integer tenureDays;

    private LocalDate startDate;
    private LocalDate maturityDate;
    private LocalDate maturedOn;
    private LocalDate closedDate;

    private BigDecimal maturityAmount;
    private FixedDepositStatus status;
    private Boolean autoRenew;
    private Integer gracePeriodDays;

    private BigDecimal penaltyAmount;
    private BigDecimal netPayout;

    private String notes;
}