package com.InternetBankingApplication.Silverstone.Controllers;

import com.InternetBankingApplication.Silverstone.DTOs.*;
import com.InternetBankingApplication.Silverstone.Services.AuthService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.data.jpa.mapping.JpaMetamodelMappingContext;
import org.springframework.context.annotation.Import;
import com.InternetBankingApplication.Silverstone.Config.SecurityConfig;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * AuthController - 11 test cases covering all 5 endpoints.
 */
@WebMvcTest(AuthController.class)
@MockBean(JpaMetamodelMappingContext.class)
@Import(SecurityConfig.class)
@DisplayName("Auth Controller Tests")
class AuthControllerTest {

    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;
    @MockBean  AuthService authService;

    private AuthResponseDTO ok(String msg) {
        AuthResponseDTO r = new AuthResponseDTO(); r.setSuccess(true); r.setMessage(msg); return r;
    }

    // POST /api/auth/login

    @Test @DisplayName("LOGIN-1: valid credentials returns 200 success=true")
    void login_valid_200() throws Exception {
        LoginRequestDTO req = new LoginRequestDTO();
        req.setUserId(1L); req.setPassword("Test@1234");
        AuthResponseDTO r = ok("OTP sent"); r.setOtpSent(true);
        Mockito.when(authService.login(any())).thenReturn(r);
        mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.otpSent").value(true));
    }

    @Test @DisplayName("LOGIN-2: null userId returns 400")
    void login_nullUserId_400() throws Exception {
        mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"password\":\"Test@1234\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test @DisplayName("LOGIN-3: null password returns 400")
    void login_nullPassword_400() throws Exception {
        mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"userId\":1}"))
                .andExpect(status().isBadRequest());
    }

    @Test @DisplayName("LOGIN-4: wrong credentials - service throws, returns 500")
    void login_wrongCredentials_500() throws Exception {
        LoginRequestDTO req = new LoginRequestDTO();
        req.setUserId(99L); req.setPassword("wrong");
        Mockito.when(authService.login(any())).thenThrow(new RuntimeException("Invalid credentials"));
        mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().is5xxServerError());
    }

    // POST /api/auth/resend-otp

    @Test @DisplayName("RESEND-OTP-1: valid userId returns 200 otpSent=true")
    void resendOtp_valid_200() throws Exception {
        OtpRequestDTO req = new OtpRequestDTO(); req.setUserId(1L);
        AuthResponseDTO r = ok("OTP resent"); r.setOtpSent(true);
        Mockito.when(authService.resendOtp(any())).thenReturn(r);
        mockMvc.perform(post("/api/auth/resend-otp").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.otpSent").value(true));
    }

    @Test @DisplayName("RESEND-OTP-2: null userId returns 400")
    void resendOtp_nullUserId_400() throws Exception {
        mockMvc.perform(post("/api/auth/resend-otp").contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest());
    }

    // POST /api/auth/verify-otp

    @Test @DisplayName("VERIFY-OTP-1: correct OTP returns 200 otpVerified=true")
    void verifyOtp_correct_200() throws Exception {
        OtpVerificationRequestDTO req = new OtpVerificationRequestDTO();
        req.setUserId(1L); req.setOtp("123456");
        AuthResponseDTO r = ok("Login successful"); r.setOtpVerified(true);
        Mockito.when(authService.verifyOtp(any())).thenReturn(r);
        mockMvc.perform(post("/api/auth/verify-otp").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.otpVerified").value(true));
    }

    @Test @DisplayName("VERIFY-OTP-2: blank otp returns 400")
    void verifyOtp_blankOtp_400() throws Exception {
        mockMvc.perform(post("/api/auth/verify-otp").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"userId\":1,\"otp\":\"\"}"))
                .andExpect(status().isBadRequest());
    }

    // POST /api/auth/forgot-password

    @Test @DisplayName("FORGOT-PWD-1: valid userId + password returns 200")
    void forgotPassword_valid_200() throws Exception {
        ForgotPasswordRequestDTO req = new ForgotPasswordRequestDTO();
        req.setUserId(1L); req.setNewPassword("NewPass@123"); req.setConfirmPassword("NewPass@123");
        Mockito.when(authService.forgotPassword(any())).thenReturn(ok("OTP sent for reset"));
        mockMvc.perform(post("/api/auth/forgot-password").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk());
    }

    @Test @DisplayName("FORGOT-PWD-2: password too short (< 6 chars) returns 400")
    void forgotPassword_shortPwd_400() throws Exception {
        ForgotPasswordRequestDTO req = new ForgotPasswordRequestDTO();
        req.setUserId(1L); req.setNewPassword("ab"); req.setConfirmPassword("ab");
        mockMvc.perform(post("/api/auth/forgot-password").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    // POST /api/auth/forgot-password/verify

    @Test @DisplayName("FORGOT-VERIFY-1: valid OTP returns 200 success=true")
    void forgotPasswordVerify_valid_200() throws Exception {
        ForgotPasswordVerifyDTO req = new ForgotPasswordVerifyDTO();
        req.setUserId(1L); req.setOtp("654321");
        Mockito.when(authService.forgotPasswordVerify(any())).thenReturn(ok("Password updated"));
        mockMvc.perform(post("/api/auth/forgot-password/verify").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.success").value(true));
    }

    @Test @DisplayName("FORGOT-VERIFY-2: blank OTP returns 400")
    void forgotPasswordVerify_blankOtp_400() throws Exception {
        ForgotPasswordVerifyDTO req = new ForgotPasswordVerifyDTO();
        req.setUserId(1L); req.setOtp("");
        mockMvc.perform(post("/api/auth/forgot-password/verify").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }
}
