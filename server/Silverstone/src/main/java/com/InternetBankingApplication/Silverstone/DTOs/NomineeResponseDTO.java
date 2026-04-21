package com.InternetBankingApplication.Silverstone.DTOs;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class NomineeResponseDTO {

    private Long nomineeId;
    private Long customerId;
    private String nomineeName;
    private String relationship;
    private String contactNumber;
    private String email;
    private String address;
}