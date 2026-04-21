package com.InternetBankingApplication.Silverstone.DTOs;

import com.InternetBankingApplication.Silverstone.Enums.BillerCategory;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class BillerResponseDTO {
    private Long billerId;
    private String code;
    private String name;
    private BillerCategory category;
    private String inputLabel;
    private String validationRegex;
    private boolean active;
    private String description;
}