package com.InternetBankingApplication.Silverstone.DTOs;

import com.InternetBankingApplication.Silverstone.Enums.LoanStatus;
import com.InternetBankingApplication.Silverstone.Enums.LoanType;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AdminLoanResponseDTO {
    private Long loanId;
    private Long customerId;
    private String customerName;
    private String customerEmail;
    private LoanType loanType;
    private BigDecimal requestedAmount;
    private BigDecimal approvedAmount;
    private Double interestRate;
    private Integer tenureMonths;
    private BigDecimal emiAmount;
    private LoanStatus status;
    private LocalDate applicationDate;
    private LocalDate approvalDate;
    private String purpose;
    private String remarks;
}
