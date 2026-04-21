package com.InternetBankingApplication.Silverstone.Controllers;

import com.InternetBankingApplication.Silverstone.DTOs.*;
import com.InternetBankingApplication.Silverstone.Services.AuthService;
import com.fasterxml.jackson.databind.ObjectMapper;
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

@WebMvcTest(AuthController.class)
@DisplayName("Auth Controller Tests")
class AuthControllerTest {

    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;
    @MockBean  AuthService authService;

    // ── helpers ────────────────────────────────────────────────────────────────

    private AuthResponseDTO successResponse(String message) {
        AuthResponseDTO dto = new AuthResponseDTO();
        dto.setMessage(message);
        dto.setSuccess(true);
        return dto;
    }

    // ── 1. Login — happy path ──────────────────────────────────────────────────

    @Test @DisplayName("POST /api/auth/login — valid credentials returns 200")
    void login_validCredentials_returns200() throws Exception {
        LoginRequestDTO req = new LoginRequestDTO();
        req.setUserId(1L);
        req.setPassword("Test@1234");

        Mockito.when(authService.login(any())).thenReturn(successResponse("OTP sent to registered email"));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    // ── 2. Login — missing userId (validation) ────────────────────────────────

    @Test @DisplayName("POST /api/auth/login — null userId returns 400")
    void login_nullUserId_returns400() throws Exception {
        LoginRequestDTO req = new LoginRequestDTO();
        req.setPassword("Test@1234");
        // userId intentionally null

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    // ── 3. Login — wrong credentials triggers service exception ───────────────

    @Test @DisplayName("POST /api/auth/login — wrong password returns error from service")
    void login_wrongPassword_propagatesException() throws Exception {
        LoginRequestDTO req = new LoginRequestDTO();
        req.setUserId(999L);
        req.setPassword("wrong");

        Mockito.when(authService.login(any())).thenThrow(new RuntimeException("Invalid credentials"));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().is5xxServerError());
    }

    // ── 4. Resend OTP — valid userId ──────────────────────────────────────────

    @Test @DisplayName("POST /api/auth/resend-otp — valid userId returns 200")
    void resendOtp_valid_returns200() throws Exception {
        OtpRequestDTO req = new OtpRequestDTO();
        req.setUserId(1L);

        Mockito.when(authService.resendOtp(any())).thenReturn(successResponse("OTP resent"));

        mockMvc.perform(post("/api/auth/resend-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk());
    }

    // ── 5. Resend OTP — missing body returns 400 ──────────────────────────────

    @Test @DisplayName("POST /api/auth/resend-otp — empty body returns 400")
    void resendOtp_emptyBody_returns400() throws Exception {
        mockMvc.perform(post("/api/auth/resend-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest());
    }

    // ── 6. Verify OTP — correct code ─────────────────────────────────────────

    @Test @DisplayName("POST /api/auth/verify-otp — correct OTP returns 200 with token")
    void verifyOtp_correctCode_returns200() throws Exception {
        OtpVerificationRequestDTO req = new OtpVerificationRequestDTO();
        req.setUserId(1L);
        req.setOtp("123456");

        AuthResponseDTO resp = successResponse("Login successful");
        resp.setToken("mock-jwt-token");
        Mockito.when(authService.verifyOtp(any())).thenReturn(resp);

        mockMvc.perform(post("/api/auth/verify-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value("mock-jwt-token"));
    }

    // ── 7. Verify OTP — wrong code ────────────────────────────────────────────

    @Test @DisplayName("POST /api/auth/verify-otp — expired OTP propagates exception")
    void verifyOtp_expired_propagatesException() throws Exception {
        OtpVerificationRequestDTO req = new OtpVerificationRequestDTO();
        req.setUserId(1L);
        req.setOtp("000000");

        Mockito.when(authService.verifyOtp(any())).thenThrow(new RuntimeException("OTP expired or invalid"));

        mockMvc.perform(post("/api/auth/verify-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().is5xxServerError());
    }

    // ── 8. Forgot password — valid email ─────────────────────────────────────

    @Test @DisplayName("POST /api/auth/forgot-password — valid email returns 200")
    void forgotPassword_validEmail_returns200() throws Exception {
        ForgotPasswordRequestDTO req = new ForgotPasswordRequestDTO();
        req.setEmailId("user@test.com");

        Mockito.when(authService.forgotPassword(any())).thenReturn(successResponse("Reset OTP sent"));

        mockMvc.perform(post("/api/auth/forgot-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk());
    }

    // ── 9. Forgot password — unknown email ────────────────────────────────────

    @Test @DisplayName("POST /api/auth/forgot-password — unknown email propagates exception")
    void forgotPassword_unknownEmail_propagatesException() throws Exception {
        ForgotPasswordRequestDTO req = new ForgotPasswordRequestDTO();
        req.setEmailId("nobody@example.com");

        Mockito.when(authService.forgotPassword(any())).thenThrow(new RuntimeException("Email not found"));

        mockMvc.perform(post("/api/auth/forgot-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().is5xxServerError());
    }

    // ── 10. Forgot password verify — success ─────────────────────────────────

    @Test @DisplayName("POST /api/auth/forgot-password/verify — valid OTP + new password returns 200")
    void forgotPasswordVerify_valid_returns200() throws Exception {
        ForgotPasswordVerifyDTO req = new ForgotPasswordVerifyDTO();
        req.setEmailId("user@test.com");
        req.setOtp("654321");
        req.setNewPassword("NewPass@123");

        Mockito.when(authService.forgotPasswordVerify(any())).thenReturn(successResponse("Password updated"));

        mockMvc.perform(post("/api/auth/forgot-password/verify")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    // ── 11. Forgot password verify — invalid OTP ─────────────────────────────

    @Test @DisplayName("POST /api/auth/forgot-password/verify — bad OTP propagates exception")
    void forgotPasswordVerify_badOtp_propagatesException() throws Exception {
        ForgotPasswordVerifyDTO req = new ForgotPasswordVerifyDTO();
        req.setEmailId("user@test.com");
        req.setOtp("000000");
        req.setNewPassword("password");

        Mockito.when(authService.forgotPasswordVerify(any())).thenThrow(new RuntimeException("Invalid OTP"));

        mockMvc.perform(post("/api/auth/forgot-password/verify")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().is5xxServerError());
    }
}
