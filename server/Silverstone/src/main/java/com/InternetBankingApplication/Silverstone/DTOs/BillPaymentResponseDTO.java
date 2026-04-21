package com.InternetBankingApplication.Silverstone.DTOs;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.InternetBankingApplication.Silverstone.Enums.BillPaymentStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class BillPaymentResponseDTO {
    private Long paymentId;
    private String referenceNumber;
    private Long customerId;
    private Long accountId;
    private String accountNumber;
    private Long billerId;
    private String billerName;
    private String billerCategory;
    private String consumerNumber;
    private BigDecimal amount;
    private BillPaymentStatus status;
    private LocalDateTime paymentDate;
    private String notes;
    private Long scheduledPaymentId;
}