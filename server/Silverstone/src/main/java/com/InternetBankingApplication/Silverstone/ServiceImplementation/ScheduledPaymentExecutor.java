package com.InternetBankingApplication.Silverstone.ServiceImplementation;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class ScheduledPaymentExecutor {

    private final BillPaymentServiceImpl billPaymentService;

    @Scheduled(cron = "0 0 1 * * *")
    public void executeScheduledPayments() {
        billPaymentService.runDueScheduledPayments();
    }
}