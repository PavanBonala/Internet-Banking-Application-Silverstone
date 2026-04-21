package com.InternetBankingApplication.Silverstone.ServiceImplementation;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class AdminRiskScanScheduler {

    private final AdminServiceImpl adminService;

    @Scheduled(cron = "0 0 3 * * *")
    public void scan() {
        adminService.runFraudScan();
    }
}