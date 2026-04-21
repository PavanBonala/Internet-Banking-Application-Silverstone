package com.InternetBankingApplication.Silverstone.Util;

import java.security.SecureRandom;

import com.InternetBankingApplication.Silverstone.Enums.CardNetworkBrand;

public final class CardNumberUtil {

    private static final SecureRandom RANDOM = new SecureRandom();

    private CardNumberUtil() {
    }

    public static String generateCardToken() {
        return BankingUtil.generateReferenceId().replace("REF-", "CARD-");
    }

    public static String generateCardNumber(CardNetworkBrand brand) {
        int length = brand == CardNetworkBrand.AMEX ? 15 : 16;
        String prefix = switch (brand) {
            case VISA -> "4";
            case MASTERCARD -> "5";
            case AMEX -> "34";
            case DISCOVER -> "6";
        };

        StringBuilder builder = new StringBuilder(prefix);
        while (builder.length() < length) {
            builder.append(RANDOM.nextInt(10));
        }
        return builder.substring(0, length);
    }

    public static String maskCardNumber(String cardNumber) {
        if (cardNumber == null || cardNumber.length() < 4) {
            return "****";
        }
        String last4 = cardNumber.substring(cardNumber.length() - 4);
        return "**** **** **** " + last4;
    }

    public static String last4(String cardNumber) {
        return cardNumber.substring(cardNumber.length() - 4);
    }
}