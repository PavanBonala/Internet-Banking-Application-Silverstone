package com.InternetBankingApplication.Silverstone.DTOs;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import com.InternetBankingApplication.Silverstone.Enums.PaymentFrequency;
import com.InternetBankingApplication.Silverstone.Enums.ScheduledPaymentStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ScheduledPaymentResponseDTO {
    private Long scheduledPaymentId;
    private Long customerId;
    private Long accountId;
    private String accountNumber;
    private Long billerId;
    private String billerName;
    private String billerCategory;
    private String consumerNumber;
    private BigDecimal amount;
    private PaymentFrequency frequency;
    private LocalDate startDate;
    private LocalDate endDate;
    private LocalDate nextExecutionDate;
    private ScheduledPaymentStatus status;
    private boolean autoPay;
    private Integer reminderDaysBefore;
    private LocalDateTime lastExecutionAt;
    private String lastReferenceNumber;
    private String notes;
}