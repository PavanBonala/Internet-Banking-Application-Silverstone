package com.InternetBankingApplication.Silverstone.ServiceImplementation;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class RewardExpiryScheduler {

    private final RewardServiceImpl rewardService;

    @Scheduled(cron = "0 0 2 1 * *")
    public void expirePointsMonthly() {
        rewardService.expirePointsJob();
    }
}