package com.InternetBankingApplication.Silverstone.DTOs;

import java.math.BigDecimal;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class BusinessApplicationRequestDTO {

    @NotBlank(message = "Business name is required")
    private String businessName;

    @NotBlank(message = "Registration number is required")
    private String registrationNumber;

    private String taxId;

    @NotBlank(message = "Industry is required")
    private String industry;

    @NotNull(message = "Monthly revenue is required")
    private BigDecimal monthlyRevenue;

    @NotNull(message = "Employee count is required")
    @Min(value = 1, message = "Employee count must be at least 1")
    private Integer employeeCount;

    private Long primaryAccountId;
    private String notes;
}