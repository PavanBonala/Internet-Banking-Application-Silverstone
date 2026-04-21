package com.InternetBankingApplication.Silverstone.Util;

public final class CreditScoreUtil {

    private CreditScoreUtil() {
    }

    public static int normalizeScore(int score) {
        if (score < 300) return 300;
        if (score > 900) return 900;
        return score;
    }
}