package com.InternetBankingApplication.Silverstone.Config;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.InternetBankingApplication.Silverstone.Entities.InsuranceProduct;
import com.InternetBankingApplication.Silverstone.Enums.InsuranceType;
import com.InternetBankingApplication.Silverstone.Repositories.InsuranceProductRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class InsuranceCatalogDataInitializer implements CommandLineRunner {

    private final InsuranceProductRepository insuranceProductRepository;

    @Override
    public void run(String... args) {
        if (insuranceProductRepository.count() > 0) {
            return;
        }

        List<InsuranceProduct> products = List.of(
                product("term-life-protection", "Term Life Protection", InsuranceType.LIFE, 18, 65, 100000, 2000000, 0.45, 32, true, false,
                        "Death benefit for a fixed period with a simple application flow.",
                        "Income protection for the family, loan protection, and affordable premiums."),
                product("whole-life-protection", "Whole Life Protection", InsuranceType.LIFE, 18, 60, 100000, 3000000, 0.65, 40, true, true,
                        "Lifetime protection with a higher premium profile.",
                        "Lifetime coverage and stronger wealth-planning suitability."),
                product("health-shield", "Health Shield", InsuranceType.HEALTH, 18, 65, 50000, 1000000, 0.55, 35, true, true,
                        "Hospitalisation and medical expense protection.",
                        "Medical protection, critical illness cover, and family safety."),
                product("critical-illness-care", "Critical Illness Care", InsuranceType.HEALTH, 18, 65, 50000, 1500000, 0.75, 42, true, true,
                        "Higher protection for serious illness events.",
                        "Focused protection against severe health shocks."),
                product("auto-protect", "Auto Protect", InsuranceType.AUTO, 18, 70, 50000, 1000000, 0.40, 28, true, false,
                        "Car and accident-related protection.",
                        "Vehicle coverage, accident support, and repair-related benefits."),
                product("property-shield", "Property Shield", InsuranceType.PROPERTY, 21, 70, 100000, 5000000, 0.50, 30, true, false,
                        "Home and property protection.",
                        "Protection for the home, contents, and natural-event losses."),
                product("mortgage-protection", "Mortgage Protection", InsuranceType.MORTGAGE_PROTECTION, 21, 65, 200000, 5000000, 0.60, 45, true, true,
                        "Pays off or reduces mortgage burden on qualifying events.",
                        "Supports home loan-linked protection inside banking journeys."),
                product("travel-guard", "Travel Guard", InsuranceType.TRAVEL, 18, 75, 5000, 250000, 0.25, 18, true, false,
                        "Trip cancellation and travel emergency protection.",
                        "Travel disruption, baggage, and emergency medical support."),
                product("travel-premium", "Travel Premium", InsuranceType.TRAVEL, 18, 75, 10000, 500000, 0.35, 24, true, true,
                        "Premium travel protection for frequent flyers.",
                        "Higher travel cover with stronger emergency protection."),
                product("purchase-protection", "Purchase Protection", InsuranceType.PURCHASE_PROTECTION, 18, 75, 1000, 250000, 0.20, 15, true, false,
                        "Protection for eligible purchases.",
                        "Useful for card-linked purchases and premium shopping."),
                product("device-protection", "Device Protection", InsuranceType.PURCHASE_PROTECTION, 18, 75, 1000, 150000, 0.22, 16, true, false,
                        "Protection for electronics and devices.",
                        "Good fit for online shopping and premium card journeys.")
        );

        insuranceProductRepository.saveAll(products);
    }

    private InsuranceProduct product(
            String code,
            String name,
            InsuranceType type,
            int minAge,
            int maxAge,
            double minCoverage,
            double maxCoverage,
            double premiumRate,
            int baseRiskScore,
            boolean requiresLinkedAccount,
            boolean requiresRiskReview,
            String shortDescription,
            String benefitsSummary) {

        InsuranceProduct product = new InsuranceProduct();
        product.setCode(code);
        product.setProductName(name);
        product.setInsuranceType(type);
        product.setMinAge(minAge);
        product.setMaxAge(maxAge);
        product.setMinCoverageAmount(BigDecimal.valueOf(minCoverage));
        product.setMaxCoverageAmount(BigDecimal.valueOf(maxCoverage));
        product.setBasePremiumRate(BigDecimal.valueOf(premiumRate));
        product.setBaseRiskScore(baseRiskScore);
        product.setRequiresLinkedAccount(requiresLinkedAccount);
        product.setRequiresRiskReview(requiresRiskReview);
        product.setShortDescription(shortDescription);
        product.setBenefitsSummary(benefitsSummary);
        product.setActive(true);
        return product;
    }
}