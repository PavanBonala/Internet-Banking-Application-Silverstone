package com.InternetBankingApplication.Silverstone.Services;

import java.util.List;
import java.util.Map;

public interface EmailService {

    void sendOtpEmail(String toEmail, String otp);

    void sendPasswordChangedEmail(String toEmail, String customerName);

    void sendAccountStatementEmail(
            String toEmail,
            String customerName,
            String accountNumber,
            String accountType,
            String branchName,
            String ifscCode,
            String statementPeriod,
            String openingBalance,
            String closingBalance,
            String totalCredits,
            String totalDebits,
            List<Map<String, String>> transactions
    );
}
