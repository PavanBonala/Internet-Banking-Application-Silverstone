package com.InternetBankingApplication.Silverstone.DTOs;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CreditProfileDTO {

    private Long customerId;
    private Integer creditScore;
    private Integer cibilScore;
    private Double utilizationRatio;
    private Integer totalAccounts;
    private Integer activeLoans;
    private Integer onTimePayments;
    private Integer latePayments;
    private Double monthlyAverageBalance;
    private LocalDateTime lastEvaluatedAt;
}