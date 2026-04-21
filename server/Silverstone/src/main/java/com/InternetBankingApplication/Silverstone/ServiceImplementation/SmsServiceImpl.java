package com.InternetBankingApplication.Silverstone.ServiceImplementation;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.InternetBankingApplication.Silverstone.Services.SmsService;

@Service
public class SmsServiceImpl implements SmsService {

    private static final Logger log = LoggerFactory.getLogger(SmsServiceImpl.class);

    @Override
    public void sendOtpSms(String mobileNumber, String otp) {
        // ── Prominent terminal display ──
        String line = "─".repeat(62);
        System.out.println("\n\u001B[96m" + line);
        System.out.println("  📱  SILVERSTONE BANKING  —  SMS OTP");
        System.out.println(line);
        System.out.printf("  OTP      :  \u001B[97m\u001B[1m%-20s\u001B[0m\u001B[96m%n", otp);
        System.out.printf("  Mobile   :  %-20s%n", mobileNumber);
        System.out.printf("  Message  :  \"Your Silverstone OTP is %s. Valid 5 mins. Do not share.\"%n", otp);
        System.out.println(line + "\u001B[0m\n");

        log.info("[SMS] OTP {} dispatched (simulated) → mobile: {}", otp, mobileNumber);

        // TODO: Replace with real SMS gateway when ready:
        // Option 1 — Twilio:    TwilioRestClient.messages.create(to, from, body)
        // Option 2 — MSG91:     POST https://api.msg91.com/api/v5/otp
        // Option 3 — AWS SNS:   snsClient.publish(request)
    }
}
