package com.InternetBankingApplication.Silverstone.ServiceImplementation;

import java.time.LocalDateTime;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.InternetBankingApplication.Silverstone.DTOs.AuthResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.ForgotPasswordRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.ForgotPasswordVerifyDTO;
import com.InternetBankingApplication.Silverstone.DTOs.LoginRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.OtpRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.OtpVerificationRequestDTO;
import com.InternetBankingApplication.Silverstone.Entities.Admin;
import com.InternetBankingApplication.Silverstone.Entities.Customer;
import com.InternetBankingApplication.Silverstone.Entities.User;
import com.InternetBankingApplication.Silverstone.Exceptions.InvalidCredentialsException;
import com.InternetBankingApplication.Silverstone.Exceptions.InvalidOtpException;
import com.InternetBankingApplication.Silverstone.Exceptions.OtpExpiredException;
import com.InternetBankingApplication.Silverstone.Exceptions.ResourceNotFoundException;
import com.InternetBankingApplication.Silverstone.Repositories.AdminRepository;
import com.InternetBankingApplication.Silverstone.Repositories.CustomerRepository;
import com.InternetBankingApplication.Silverstone.Repositories.UserRepository;
import com.InternetBankingApplication.Silverstone.Services.AuthService;
import com.InternetBankingApplication.Silverstone.Services.EmailService;
import com.InternetBankingApplication.Silverstone.Services.SmsService;
import com.InternetBankingApplication.Silverstone.Util.OtpUtil;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final AdminRepository adminRepository;
    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final SmsService smsService;

    @Override
    @Transactional
    public AuthResponseDTO login(LoginRequestDTO request) {
        User user = userRepository.findByUserId(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + request.getUserId()));

        if (!user.isEnabled()) {
            throw new InvalidCredentialsException("User account is disabled");
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new InvalidCredentialsException("Invalid password");
        }

        String otp = OtpUtil.generateOtp();
        user.setOtp(otp);
        user.setOtpExpiry(LocalDateTime.now().plusMinutes(5));
        user.setOtpVerified(false);
        userRepository.save(user);

        sendOtpToRegisteredContacts(user);

        return new AuthResponseDTO(
                "OTP sent successfully to registered email and mobile number",
                true,
                user.getUserId(),
                user.getRole(),
                true,
                false
        );
    }

    @Override
    @Transactional
    public AuthResponseDTO resendOtp(OtpRequestDTO request) {
        User user = userRepository.findByUserId(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + request.getUserId()));

        String otp = OtpUtil.generateOtp();
        user.setOtp(otp);
        user.setOtpExpiry(LocalDateTime.now().plusMinutes(5));
        user.setOtpVerified(false);
        userRepository.save(user);

        sendOtpToRegisteredContacts(user);

        return new AuthResponseDTO(
                "OTP resent successfully",
                true,
                user.getUserId(),
                user.getRole(),
                true,
                false
        );
    }

    @Override
    @Transactional
    public AuthResponseDTO verifyOtp(OtpVerificationRequestDTO request) {
        User user = userRepository.findByUserId(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + request.getUserId()));

        if (user.getOtp() == null || user.getOtpExpiry() == null) {
            throw new InvalidOtpException("OTP not generated. Please login again.");
        }

        if (LocalDateTime.now().isAfter(user.getOtpExpiry())) {
            throw new OtpExpiredException("OTP has expired. Please request a new OTP.");
        }

        if (!user.getOtp().equals(request.getOtp())) {
            throw new InvalidOtpException("Invalid OTP");
        }

        user.setOtp(null);
        user.setOtpExpiry(null);
        user.setOtpVerified(true);
        userRepository.save(user);

        return new AuthResponseDTO(
                "Login successful",
                true,
                user.getUserId(),
                user.getRole(),
                false,
                true
        );
    }

    /* ────────────────────────────────────────────────────────────────
       FORGOT PASSWORD — Step 1: validate, store pending hash, send OTP
       ──────────────────────────────────────────────────────────────── */
    @Override
    @Transactional
    public AuthResponseDTO forgotPassword(ForgotPasswordRequestDTO request) {
        User user = userRepository.findByUserId(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("No account found with User ID: " + request.getUserId()));

        if (!user.isEnabled()) {
            throw new InvalidCredentialsException("User account is disabled");
        }

        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new InvalidCredentialsException("Passwords do not match");
        }

        // Hash and hold the new password until OTP is confirmed
        user.setPendingPassword(passwordEncoder.encode(request.getNewPassword()));

        // Generate fresh OTP
        String otp = OtpUtil.generateOtp();
        user.setOtp(otp);
        user.setOtpExpiry(LocalDateTime.now().plusMinutes(5));
        user.setOtpVerified(false);
        userRepository.save(user);

        sendOtpToRegisteredContacts(user);

        return new AuthResponseDTO(
                "OTP sent to your registered email and mobile number. Please verify to complete the password reset.",
                true,
                user.getUserId(),
                user.getRole(),
                true,
                false
        );
    }

    /* ────────────────────────────────────────────────────────────────
       FORGOT PASSWORD — Step 2: verify OTP, apply new password
       ──────────────────────────────────────────────────────────────── */
    @Override
    @Transactional
    public AuthResponseDTO forgotPasswordVerify(ForgotPasswordVerifyDTO request) {
        User user = userRepository.findByUserId(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("No account found with User ID: " + request.getUserId()));

        if (user.getOtp() == null || user.getOtpExpiry() == null) {
            throw new InvalidOtpException("OTP not generated. Please restart the password reset process.");
        }

        if (LocalDateTime.now().isAfter(user.getOtpExpiry())) {
            throw new OtpExpiredException("OTP has expired. Please restart the password reset process.");
        }

        if (!user.getOtp().equals(request.getOtp())) {
            throw new InvalidOtpException("Invalid OTP. Please try again.");
        }

        if (user.getPendingPassword() == null) {
            throw new InvalidOtpException("Session expired. Please restart the password reset process.");
        }

        // Apply the pending password
        user.setPassword(user.getPendingPassword());
        user.setPendingPassword(null);
        user.setOtp(null);
        user.setOtpExpiry(null);
        user.setOtpVerified(false);
        userRepository.save(user);

        // Send confirmation email
        sendPasswordChangedNotification(user);

        return new AuthResponseDTO(
                "Password reset successful. You can now log in with your new password.",
                true,
                user.getUserId(),
                user.getRole(),
                false,
                false
        );
    }

    private void sendPasswordChangedNotification(User user) {
        if ("ADMIN".equalsIgnoreCase(user.getRole())) {
            Admin admin = adminRepository.findByUser_UserId(user.getUserId())
                    .orElseThrow(() -> new ResourceNotFoundException("Admin profile not found"));
            emailService.sendPasswordChangedEmail(admin.getAdminEmailId(), admin.getAdminName());
            return;
        }

        Customer customer = customerRepository.findByUser_UserId(user.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer profile not found"));
        emailService.sendPasswordChangedEmail(customer.getEmailId(), customer.getCustomerName());
    }

    private void sendOtpToRegisteredContacts(User user) {        String otp = user.getOtp();

        if ("ADMIN".equalsIgnoreCase(user.getRole())) {
            Admin admin = adminRepository.findByUser_UserId(user.getUserId())
                    .orElseThrow(() -> new ResourceNotFoundException("Admin profile not found for user ID: " + user.getUserId()));

            emailService.sendOtpEmail(admin.getAdminEmailId(), otp);
            smsService.sendOtpSms(admin.getAdminContact(), otp);
            return;
        }

        Customer customer = customerRepository.findByUser_UserId(user.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer profile not found for user ID: " + user.getUserId()));

        emailService.sendOtpEmail(customer.getEmailId(), otp);
        smsService.sendOtpSms(customer.getPhoneNo(), otp);
    }
}