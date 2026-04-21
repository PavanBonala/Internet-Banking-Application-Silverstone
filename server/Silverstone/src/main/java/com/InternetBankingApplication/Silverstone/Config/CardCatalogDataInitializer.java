package com.InternetBankingApplication.Silverstone.Config;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.InternetBankingApplication.Silverstone.Entities.CardProduct;
import com.InternetBankingApplication.Silverstone.Enums.CardCategory;
import com.InternetBankingApplication.Silverstone.Enums.CardFamily;
import com.InternetBankingApplication.Silverstone.Enums.CardNetworkBrand;
import com.InternetBankingApplication.Silverstone.Repositories.CardProductRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class CardCatalogDataInitializer implements CommandLineRunner {

    private final CardProductRepository cardProductRepository;

    @Override
    public void run(String... args) {
        if (cardProductRepository.count() > 0) {
            return;
        }

        List<CardProduct> products = List.of(
                // Debit cards
                product("everyday-cashback-debit", "Everyday Cashback Debit", CardFamily.DEBIT, CardCategory.CASHBACK, CardNetworkBrand.VISA, false, true, true, false, false, false, 0, 0, 0, 0, "Daily purchases with cash-back style perks."),
                product("fuel-saver-debit", "Fuel Saver Debit", CardFamily.DEBIT, CardCategory.FUEL, CardNetworkBrand.MASTERCARD, false, true, true, false, false, false, 0, 0, 0, 0, "Fuel spends and roadside convenience."),
                product("shopping-plus-debit", "Shopping Plus Debit", CardFamily.DEBIT, CardCategory.SHOPPING, CardNetworkBrand.VISA, false, true, true, false, false, false, 0, 0, 0, 0, "Retail and e-commerce friendly debit card."),
                product("travel-debit", "Travel Debit", CardFamily.DEBIT, CardCategory.TRAVEL, CardNetworkBrand.MASTERCARD, false, true, true, false, false, false, 0, 0, 0, 0, "Great for domestic and international travel."),
                product("student-debit", "Student Debit", CardFamily.DEBIT, CardCategory.STUDENT, CardNetworkBrand.VISA, false, true, true, false, false, false, 0, 0, 0, 0, "Low-fee student account companion."),
                product("family-debit", "Family Debit", CardFamily.DEBIT, CardCategory.FAMILY, CardNetworkBrand.DISCOVER, false, true, true, false, false, false, 0, 0, 0, 0, "Family budget and everyday spending."),
                product("premium-debit", "Premium Debit", CardFamily.DEBIT, CardCategory.PREMIUM, CardNetworkBrand.VISA, false, true, true, false, false, false, 0, 0, 0, 0, "Premium perks and elevated service."),
                product("online-secure-debit", "Online Secure Debit", CardFamily.DEBIT, CardCategory.ONLINE, CardNetworkBrand.MASTERCARD, false, true, true, false, false, false, 0, 0, 0, 0, "Designed for safer online shopping."),
                product("rewards-debit", "Rewards Debit", CardFamily.DEBIT, CardCategory.REWARDS, CardNetworkBrand.VISA, false, true, true, false, false, false, 0, 0, 0, 0, "Rewards-linked debit usage."),
                product("salary-debit", "Salary Debit", CardFamily.DEBIT, CardCategory.LIFESTYLE, CardNetworkBrand.MASTERCARD, false, true, true, false, false, false, 0, 0, 0, 0, "Daily spending for salary accounts."),

                // Credit cards
                product("lifestyle-rewards-credit", "Lifestyle Rewards Credit", CardFamily.CREDIT, CardCategory.LIFESTYLE, CardNetworkBrand.VISA, true, false, true, false, false, false, 0, 0, 100000, 500000, "Lifestyle rewards and flexible installments."),
                product("fuel-rewards-credit", "Fuel Rewards Credit", CardFamily.CREDIT, CardCategory.FUEL, CardNetworkBrand.MASTERCARD, true, false, true, false, false, false, 0, 0, 80000, 300000, "Fuel savings and spend tracking."),
                product("shopping-elite-credit", "Shopping Elite Credit", CardFamily.CREDIT, CardCategory.SHOPPING, CardNetworkBrand.VISA, true, false, true, false, false, false, 0, 0, 120000, 600000, "Shopping benefits and milestone rewards."),
                product("online-saver-credit", "Online Saver Credit", CardFamily.CREDIT, CardCategory.ONLINE, CardNetworkBrand.DISCOVER, true, false, true, false, false, false, 0, 0, 75000, 250000, "Online spend and e-commerce protections."),
                product("travel-elite-credit", "Travel Elite Credit", CardFamily.CREDIT, CardCategory.TRAVEL, CardNetworkBrand.MASTERCARD, true, false, true, false, false, false, 0, 0, 150000, 750000, "Travel perks and lounge-style positioning."),
                product("cashback-pro-credit", "Cashback Pro Credit", CardFamily.CREDIT, CardCategory.CASHBACK, CardNetworkBrand.VISA, true, false, true, false, false, false, 0, 0, 90000, 350000, "Cashback-led everyday credit card."),
                product("premium-metal-credit", "Premium Metal Credit", CardFamily.CREDIT, CardCategory.PREMIUM, CardNetworkBrand.AMEX, true, false, true, false, false, false, 0, 0, 250000, 1000000, "Premium lifestyle and high-touch benefits."),
                product("business-rewards-credit", "Business Rewards Credit", CardFamily.CREDIT, CardCategory.BUSINESS, CardNetworkBrand.MASTERCARD, true, false, true, false, false, false, 0, 0, 200000, 900000, "SME spend, rewards and controls."),
                product("secured-builder-credit", "Secured Builder Credit", CardFamily.CREDIT, CardCategory.SECURED, CardNetworkBrand.VISA, true, false, true, false, false, false, 0, 0, 25000, 150000, "Credit-building secured card."),
                product("dining-rewards-credit", "Dining Rewards Credit", CardFamily.CREDIT, CardCategory.REWARDS, CardNetworkBrand.AMEX, true, false, true, false, false, false, 0, 0, 110000, 450000, "Dining and lifestyle rewards."),

                // Forex cards
                product("global-forex-card", "Global Forex Card", CardFamily.FOREX, CardCategory.TRAVEL, CardNetworkBrand.VISA, false, false, true, false, true, false, 0, 0, 0, 0, "Multi-currency travel card."),
                product("student-forex-card", "Student Forex Card", CardFamily.FOREX, CardCategory.STUDENT, CardNetworkBrand.MASTERCARD, false, false, true, false, true, false, 0, 0, 0, 0, "Student travel and study abroad use."),
                product("business-forex-card", "Business Forex Card", CardFamily.FOREX, CardCategory.BUSINESS, CardNetworkBrand.VISA, false, false, true, false, true, false, 0, 0, 0, 0, "Business travel and foreign spends."),

                // EMI cards
                product("emi-flex-card", "EMI Flex Card", CardFamily.EMI, CardCategory.LIFESTYLE, CardNetworkBrand.VISA, true, false, true, true, false, false, 0, 0, 100000, 400000, "Convert purchases into EMIs."),
                product("large-purchase-emi-card", "Large Purchase EMI Card", CardFamily.EMI, CardCategory.PREMIUM, CardNetworkBrand.MASTERCARD, true, false, true, true, false, false, 0, 0, 150000, 500000, "Large ticket purchase EMI conversion.")
        );

        cardProductRepository.saveAll(products);
    }

    private CardProduct product(
            String slug,
            String name,
            CardFamily family,
            CardCategory category,
            CardNetworkBrand brand,
            boolean creditCheckRequired,
            boolean linkedAccountRequired,
            boolean virtualCardEnabled,
            boolean emiEnabled,
            boolean forexEnabled,
            boolean active,
            double annualFee,
            double joiningFee,
            double defaultLimit,
            double maxLimit,
            String benefits) {

        CardProduct product = new CardProduct();
        product.setSlug(slug);
        product.setProductName(name);
        product.setShortDescription(benefits);
        product.setCardFamily(family);
        product.setCategory(category);
        product.setNetworkBrand(brand);
        product.setCreditCheckRequired(creditCheckRequired);
        product.setLinkedAccountRequired(linkedAccountRequired);
        product.setVirtualCardEnabled(virtualCardEnabled);
        product.setEmiEnabled(emiEnabled);
        product.setForexEnabled(forexEnabled);
        product.setActive(active || true);
        product.setAnnualFee(BigDecimal.valueOf(annualFee));
        product.setJoiningFee(BigDecimal.valueOf(joiningFee));
        product.setDefaultCreditLimit(BigDecimal.valueOf(defaultLimit));
        product.setMaxCreditLimit(BigDecimal.valueOf(maxLimit));
        product.setMinCreditScore(family == CardFamily.CREDIT || family == CardFamily.EMI ? 650 : 0);
        product.setBenefitsSummary(benefits);
        return product;
    }
}