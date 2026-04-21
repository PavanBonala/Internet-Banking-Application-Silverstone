package com.InternetBankingApplication.Silverstone.DTOs;

import java.time.LocalDate;

import com.InternetBankingApplication.Silverstone.Enums.Gender;
import com.InternetBankingApplication.Silverstone.Enums.GovtIDType;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CustomerRegistrationRequestDTO {

    // ── Required core fields ────────────────────────────────────────────────

    @NotBlank(message = "Customer name is required")
    private String customerName;

    @NotBlank(message = "Email is required")
    @Email(message = "Enter a valid email address")
    private String emailId;

    @NotBlank(message = "Phone number is required")
    private String phoneNo;

    @NotNull(message = "Age is required")
    @Min(value = 18, message = "Customer must be at least 18 years old")
    private Integer age;

    @NotNull(message = "Gender is required")
    private Gender gender;

    @NotBlank(message = "Password is required")
    private String password;

    // ── Extended KYC fields (all optional at registration) ──────────────────

    private LocalDate dateOfBirth;
    private String fatherName;
    private String motherName;
    private String maritalStatus;
    private String spouseName;
    private String nationality;
    private String occupation;
    private String annualIncome;
    private String sourceOfFunds;

    // Address
    private String addressLine1;
    private String addressLine2;
    private String city;
    private String state;
    private String pinCode;
    private String country;

    // Primary KYC document
    private GovtIDType govtIdType;
    private String govtIdNumber;

    // Secondary KYC document (e.g. PAN)
    private GovtIDType secondaryIdType;
    private String secondaryIdNumber;
}
