package com.InternetBankingApplication.Silverstone.DTOs;

import java.time.LocalDate;

import com.InternetBankingApplication.Silverstone.Enums.Gender;
import com.InternetBankingApplication.Silverstone.Enums.GovtIDType;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CustomerProfileDTO {

    private Long customerId;
    private String customerName;
    private String emailId;
    private String phoneNo;
    private Integer age;
    private Gender gender;
    private Long userId;
    private String role;

    // Extended KYC fields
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

    // KYC docs
    private GovtIDType govtIdType;
    private String govtIdNumber;
    private GovtIDType secondaryIdType;
    private String secondaryIdNumber;
    private boolean kycVerified;
}
