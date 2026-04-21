package com.InternetBankingApplication.Silverstone.DTOs;

import com.InternetBankingApplication.Silverstone.Enums.LoanType;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class LoanCatalogItemDTO {
    private LoanType loanType;
    private String title;
    private String description;
    private BigDecimal minAmount;
    private BigDecimal maxAmount;
    private Integer minTenureMonths;
    private Integer maxTenureMonths;
    private Double indicativeRate;
}