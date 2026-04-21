package com.InternetBankingApplication.Silverstone.DTOs;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AdminCustomerResponseDTO {
    private Long customerId;
    private String customerName;
    private String emailId;
    private String phoneNo;
    private Long userId;
    private Integer accountCount;
    private Integer activeAccountCount;
    private List<String> accountNumbers;
}