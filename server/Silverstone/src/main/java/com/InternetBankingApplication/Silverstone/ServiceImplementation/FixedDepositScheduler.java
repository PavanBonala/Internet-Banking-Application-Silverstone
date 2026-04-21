package com.InternetBankingApplication.Silverstone.ServiceImplementation;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class FixedDepositScheduler {

    private final FixedDepositServiceImpl fixedDepositService;

    @Scheduled(cron = "0 0 1 * * *")
    public void processFixedDeposits() {
        fixedDepositService.processMaturedDeposits();
    }
}