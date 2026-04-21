package com.InternetBankingApplication.Silverstone.Util;

import java.time.LocalDateTime;
import java.util.UUID;

public final class BankingUtil {

    private BankingUtil() {
    }

    public static String generateAccountNumber() {
        return "IBA" + System.currentTimeMillis();
    }

    public static String generateReferenceId() {
        return "TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }
}