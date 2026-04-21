package com.InternetBankingApplication.Silverstone.Controllers;

import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import com.InternetBankingApplication.Silverstone.DTOs.AuthResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.ForgotPasswordRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.ForgotPasswordVerifyDTO;
import com.InternetBankingApplication.Silverstone.DTOs.LoginRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.OtpRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.OtpVerificationRequestDTO;
import com.InternetBankingApplication.Silverstone.Services.AuthService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Validated
@Tag(name = "Authentication APIs", description = "Login and OTP APIs")
public class AuthController {

    private final AuthService authService;

    @Operation(summary = "Login with UserID and Password")
    @PostMapping("/login")
    public ResponseEntity<AuthResponseDTO> login(@Valid @RequestBody LoginRequestDTO request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @Operation(summary = "Resend OTP")
    @PostMapping("/resend-otp")
    public ResponseEntity<AuthResponseDTO> resendOtp(@Valid @RequestBody OtpRequestDTO request) {
        return ResponseEntity.ok(authService.resendOtp(request));
    }

    @Operation(summary = "Verify OTP")
    @PostMapping("/verify-otp")
    public ResponseEntity<AuthResponseDTO> verifyOtp(@Valid @RequestBody OtpVerificationRequestDTO request) {
        return ResponseEntity.ok(authService.verifyOtp(request));
    }

    @Operation(summary = "Forgot password â€” request OTP")
    @PostMapping("/forgot-password")
    public ResponseEntity<AuthResponseDTO> forgotPassword(@Valid @RequestBody ForgotPasswordRequestDTO request) {
        return ResponseEntity.ok(authService.forgotPassword(request));
    }

    @Operation(summary = "Forgot password â€” verify OTP and apply new password")
    @PostMapping("/forgot-password/verify")
    public ResponseEntity<AuthResponseDTO> forgotPasswordVerify(@Valid @RequestBody ForgotPasswordVerifyDTO request) {
        return ResponseEntity.ok(authService.forgotPasswordVerify(request));
    }
}