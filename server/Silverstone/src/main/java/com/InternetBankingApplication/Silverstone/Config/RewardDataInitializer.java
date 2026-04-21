package com.InternetBankingApplication.Silverstone.Config;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.InternetBankingApplication.Silverstone.Entities.RewardRedemptionCatalog;
import com.InternetBankingApplication.Silverstone.Entities.RewardRule;
import com.InternetBankingApplication.Silverstone.Enums.RewardRedemptionType;
import com.InternetBankingApplication.Silverstone.Enums.RewardSourceType;
import com.InternetBankingApplication.Silverstone.Repositories.RewardRedemptionCatalogRepository;
import com.InternetBankingApplication.Silverstone.Repositories.RewardRuleRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class RewardDataInitializer implements CommandLineRunner {

    private final RewardRedemptionCatalogRepository catalogRepository;
    private final RewardRuleRepository ruleRepository;

    @Override
    public void run(String... args) {
        if (catalogRepository.count() == 0) {
            catalogRepository.saveAll(List.of(
                    catalog("cashback-100", "Cashback Credit", RewardRedemptionType.CASHBACK, 1000, new BigDecimal("10.00"), false, false, "Bank Cashback", "Convert points to cashback", "100 points = $1.00", 1),
                    catalog("giftcard-2000", "Premium Gift Card", RewardRedemptionType.GIFT_CARD, 2000, new BigDecimal("20.00"), false, false, "Retail Partners", "Redeem points for gift cards", "Gift card fulfillment may vary by partner", 2),
                    catalog("travel-voucher-5000", "Travel Voucher", RewardRedemptionType.TRAVEL, 5000, new BigDecimal("50.00"), false, false, "Travel Desk", "Use points for travel vouchers", "Subject to travel terms", 3),
                    catalog("statement-credit-1500", "Statement Credit", RewardRedemptionType.STATEMENT_CREDIT, 1500, new BigDecimal("15.00"), false, false, "Card Ledger", "Apply credit to eligible account", "A statement credit reduces outstanding balance", 4),
                    catalog("air-miles-3000", "Air Miles Pack", RewardRedemptionType.MILES, 3000, new BigDecimal("30.00"), true, true, "Partner Airline", "Transferable airline-style miles", "Step-up verification required", 5),
                    catalog("voucher-2500", "Shopping Voucher", RewardRedemptionType.VOUCHERS, 2500, new BigDecimal("25.00"), false, false, "Retail Network", "Digital voucher redemption", "Voucher code delivery simulated", 6)
            ));
        }

        if (ruleRepository.count() == 0) {
            ruleRepository.saveAll(List.of(
                    rule("travel-5x", "TRAVEL", RewardSourceType.TRAVEL, new BigDecimal("5.00"), "5x rewards on travel"),
                    rule("dining-3x", "DINING", RewardSourceType.CARD_SPEND, new BigDecimal("3.00"), "3x rewards on dining"),
                    rule("utilities-2x", "UTILITIES", RewardSourceType.BILLPAY, new BigDecimal("2.00"), "2x rewards on utility bill pay"),
                    rule("insurance-2x", "INSURANCE", RewardSourceType.INSURANCE, new BigDecimal("2.00"), "2x rewards on insurance premium"),
                    rule("default-1x", "DEFAULT", RewardSourceType.OTHER, new BigDecimal("1.00"), "Default earn rate")
            ));
        }
    }

    private RewardRedemptionCatalog catalog(
            String code,
            String title,
            RewardRedemptionType type,
            long pointsCost,
            BigDecimal cashValue,
            boolean stepUp,
            boolean active,
            String partnerName,
            String description,
            String terms,
            int order) {

        RewardRedemptionCatalog item = new RewardRedemptionCatalog();
        item.setCode(code);
        item.setTitle(title);
        item.setRedemptionType(type);
        item.setPointsCost(pointsCost);
        item.setCashValue(cashValue);
        item.setRequiresStepUpVerification(stepUp);
        item.setActive(active);
        item.setPartnerName(partnerName);
        item.setDescription(description);
        item.setTermsSummary(terms);
        item.setDisplayOrder(order);
        return item;
    }

    private RewardRule rule(
            String code,
            String categoryOrTag,
            RewardSourceType sourceType,
            BigDecimal multiplier,
            String description) {

        RewardRule rule = new RewardRule();
        rule.setCode(code);
        rule.setCategoryOrTag(categoryOrTag);
        rule.setSourceType(sourceType);
        rule.setMultiplier(multiplier);
        rule.setDescription(description);
        rule.setActive(true);
        return rule;
    }
}