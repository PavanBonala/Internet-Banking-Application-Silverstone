package com.InternetBankingApplication.Silverstone.DTOs;

import com.InternetBankingApplication.Silverstone.Enums.CardApplicationStatus;
import com.InternetBankingApplication.Silverstone.Enums.CardFamily;
import com.InternetBankingApplication.Silverstone.Enums.CardNetworkBrand;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AdminCardApplicationResponseDTO {
    private Long applicationId;
    private Long customerId;
    private String customerName;
    private String customerEmail;
    private String productName;
    private CardFamily cardFamily;
    private CardNetworkBrand networkBrand;
    private String embossName;
    private BigDecimal requestedLimit;
    private BigDecimal approvedLimit;
    private CardApplicationStatus status;
    private String decisionReason;
    private LocalDateTime appliedAt;
    private LocalDateTime reviewedAt;
}
