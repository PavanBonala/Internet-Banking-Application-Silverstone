package com.InternetBankingApplication.Silverstone.DTOs;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class BeneficiaryResponseDTO {

    private Long beneficiaryId;
    private Long customerId;
    private String beneficiaryName;
    private String accountNumber;
    private String accountHolderName;
    private String bankName;
    private String ifscCode;
    private String nickname;
    private boolean verified;
    private LocalDateTime createdAt;
}