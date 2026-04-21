package com.InternetBankingApplication.Silverstone.DTOs;

import com.InternetBankingApplication.Silverstone.Enums.LoanStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AdminLoanActionResponseDTO {
    private Long loanId;
    private String previousStatus;
    private LoanStatus newStatus;
    private String action;
    private String message;
    private LocalDateTime actionAt;
}
