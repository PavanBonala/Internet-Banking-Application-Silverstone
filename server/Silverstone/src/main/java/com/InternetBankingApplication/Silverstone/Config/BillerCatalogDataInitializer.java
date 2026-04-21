package com.InternetBankingApplication.Silverstone.Config;

import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.InternetBankingApplication.Silverstone.Entities.Biller;
import com.InternetBankingApplication.Silverstone.Enums.BillerCategory;
import com.InternetBankingApplication.Silverstone.Repositories.BillerRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class BillerCatalogDataInitializer implements CommandLineRunner {

    private final BillerRepository billerRepository;

    @Override
    public void run(String... args) {
        if (billerRepository.count() > 0) {
            return;
        }

        List<Biller> billers = List.of(
                biller("electricity-metro", "Metro Electricity", BillerCategory.UTILITIES, "Consumer Number", "^[0-9]{8,12}$", "Electricity bill presentment and payment."),
                biller("water-city", "City Water Board", BillerCategory.UTILITIES, "Account Number", "^[0-9]{6,14}$", "Water utility payments."),
                biller("mobile-prepaid", "Mobile Prepaid Recharge", BillerCategory.TELECOM, "Mobile Number", "^[0-9]{10}$", "Instant prepaid recharge."),
                biller("mobile-postpaid", "Mobile Postpaid", BillerCategory.TELECOM, "Mobile Number", "^[0-9]{10}$", "Monthly mobile postpaid bill."),
                biller("internet-broadband", "Broadband ISP", BillerCategory.SUBSCRIPTION, "Customer ID", "^[A-Z0-9]{6,16}$", "Internet and broadband payments."),
                biller("dth-tv", "DTH TV", BillerCategory.SUBSCRIPTION, "Subscriber ID", "^[0-9]{8,16}$", "Digital TV subscription."),
                biller("loan-emi-home", "Home Loan EMI", BillerCategory.LOAN_EMI, "Loan Account Number", "^[0-9]{8,20}$", "Monthly home loan EMI."),
                biller("loan-emi-personal", "Personal Loan EMI", BillerCategory.LOAN_EMI, "Loan Account Number", "^[0-9]{8,20}$", "Monthly personal loan EMI."),
                biller("fastag-national", "National FASTag", BillerCategory.FASTAG, "Vehicle Number", "^[A-Z]{2}[0-9]{2}[A-Z]{1,2}[0-9]{4}$", "FASTag recharge."),
                biller("property-tax", "Municipal Property Tax", BillerCategory.TAX, "Property ID", "^[A-Z0-9\\-]{6,20}$", "Property tax payment."),
                biller("travel-insurance", "Travel Insurance Premium", BillerCategory.INSURANCE, "Policy/Quote ID", "^[A-Z0-9]{6,20}$", "Premium collection for travel insurance."),
                biller("subscription-stream", "Streaming Subscription", BillerCategory.SUBSCRIPTION, "Subscriber Email", "^.+@.+\\..+$", "Monthly subscription payment.")
        );

        billerRepository.saveAll(billers);
    }

    private Biller biller(String code, String name, BillerCategory category, String inputLabel, String validationRegex, String description) {
        Biller biller = new Biller();
        biller.setCode(code);
        biller.setName(name);
        biller.setCategory(category);
        biller.setInputLabel(inputLabel);
        biller.setValidationRegex(validationRegex);
        biller.setDescription(description);
        biller.setActive(true);
        return biller;
    }
}