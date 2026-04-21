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
public class AdminAuditLogResponseDTO {
    private Long auditLogId;
    private String adminUserId;
    private String action;
    private String targetType;
    private String targetValue;
    private String details;
    private LocalDateTime actionAt;
}