package com.InternetBankingApplication.Silverstone.ServiceImplementation;

import java.time.LocalDate;
import java.util.List;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.InternetBankingApplication.Silverstone.Entities.SipPlan;
import com.InternetBankingApplication.Silverstone.Enums.SipStatus;
import com.InternetBankingApplication.Silverstone.Repositories.SipPlanRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class SipScheduler {

    private final SipPlanRepository sipPlanRepository;
    private final SipServiceImpl sipServiceImpl;

    @Scheduled(cron = "0 0 9 * * *")
    public void executeDueSips() {
        List<SipPlan> duePlans = sipPlanRepository.findByStatusAndNextExecutionDateLessThanEqual(
                SipStatus.ACTIVE,
                LocalDate.now()
        );

        for (SipPlan plan : duePlans) {
            try {
                sipServiceImpl.executeDueSip(plan.getSipId());
            } catch (Exception ignored) {
                // keep scheduler resilient
            }
        }
    }
}