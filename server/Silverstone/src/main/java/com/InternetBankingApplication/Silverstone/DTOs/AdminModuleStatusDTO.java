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
public class AdminModuleStatusDTO {
    private String name;
    private String status;
    private String summary;
    private LocalDateTime lastCheckedAt;
}