package com.InternetBankingApplication.Silverstone.DTOs;

import com.InternetBankingApplication.Silverstone.Enums.RepaymentStatus;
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
public class LoanRepaymentResponseDTO {

    private String referenceId;
    private BigDecimal amountPaid;
    private BigDecimal principalComponent;
    private BigDecimal interestComponent;
    private RepaymentStatus status;
    private LocalDate paymentDate;
    private String note;
}