package com.InternetBankingApplication.Silverstone.DTOs;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AdminOverviewDTO {
    private String bankName;
    private Long customersCount;
    private Long accountsCount;
    private Long activeAccountsCount;
    private Long suspendedAccountsCount;
    private Long inactiveAccountsCount;
    private Long closedAccountsCount;
    private Long fraudAlertsCount;
    private Long openFraudAlertsCount;
    private Long ledgerEventsCount;
    private Long auditLogsCount;
    private Long pendingApprovals;
    private Long healthyModules;
    private Long totalModules;
}