package com.InternetBankingApplication.Silverstone.DTOs;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AdminAccountActionResponseDTO {
    private String accountNumber;
    private String previousStatus;
    private String currentStatus;
    private String action;
    private String adminComment;
    private LocalDateTime actionAt;
}