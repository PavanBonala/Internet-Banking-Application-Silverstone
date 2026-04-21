package com.InternetBankingApplication.Silverstone.DTOs;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class NomineeRequestDTO {

    @NotBlank
    private String nomineeName;

    @NotBlank
    private String relationship;

    @NotBlank
    private String contactNumber;

    @NotBlank
    private String email;

    @NotBlank
    private String address;

    private String idProofType;
    private String idProofNumber;
}