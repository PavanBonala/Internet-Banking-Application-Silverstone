package com.InternetBankingApplication.Silverstone.Services;

import com.InternetBankingApplication.Silverstone.DTOs.AuthResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.ForgotPasswordRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.ForgotPasswordVerifyDTO;
import com.InternetBankingApplication.Silverstone.DTOs.LoginRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.OtpRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.OtpVerificationRequestDTO;

public interface AuthService {

    AuthResponseDTO login(LoginRequestDTO request);

    AuthResponseDTO resendOtp(OtpRequestDTO request);

    AuthResponseDTO verifyOtp(OtpVerificationRequestDTO request);

    AuthResponseDTO forgotPassword(ForgotPasswordRequestDTO request);

    AuthResponseDTO forgotPasswordVerify(ForgotPasswordVerifyDTO request);
}