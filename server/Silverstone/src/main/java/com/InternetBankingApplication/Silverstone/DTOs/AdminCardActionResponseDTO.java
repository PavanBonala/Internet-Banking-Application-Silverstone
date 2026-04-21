package com.InternetBankingApplication.Silverstone.DTOs;

import com.InternetBankingApplication.Silverstone.Enums.CardApplicationStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AdminCardActionResponseDTO {
    private Long applicationId;
    private String previousStatus;
    private CardApplicationStatus newStatus;
    private String action;
    private String message;
    private LocalDateTime actionAt;
}
