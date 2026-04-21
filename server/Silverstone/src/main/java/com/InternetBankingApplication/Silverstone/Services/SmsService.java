package com.InternetBankingApplication.Silverstone.Services;

public interface SmsService {
    void sendOtpSms(String mobileNumber, String otp);
}