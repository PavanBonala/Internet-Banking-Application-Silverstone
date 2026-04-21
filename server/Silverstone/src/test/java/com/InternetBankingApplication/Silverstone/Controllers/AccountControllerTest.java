package com.InternetBankingApplication.Silverstone.Controllers;

import com.InternetBankingApplication.Silverstone.DTOs.*;
import com.InternetBankingApplication.Silverstone.Enums.AccountType;
import com.InternetBankingApplication.Silverstone.Services.AccountService;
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
import java.math.BigDecimal;
import java.util.List;

import static org.hamcrest.Matchers.containsString;
import static org.mockito.ArgumentMatchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * AccountController - 12 test cases covering all 9 endpoints.
 */
@WebMvcTest(AccountController.class)
@MockBean(JpaMetamodelMappingContext.class)
@Import(SecurityConfig.class)
@DisplayName("Account Controller Tests")
class AccountControllerTest {

    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;
    @MockBean  AccountService accountService;

    private AccountResponseDTO sampleAccount() {
        AccountResponseDTO a = new AccountResponseDTO();
        a.setAccountId(1L);
        a.setAccountNumber("SB-100001");
        a.setBalance(new BigDecimal("50000.00"));
        a.setAccountType(AccountType.SAVINGS);
        return a;
    }

    // POST /api/accounts

    @Test @DisplayName("ACCT-1: open account with valid body returns 200 with accountNumber")
    void openAccount_valid_200() throws Exception {
        AccountOpenRequestDTO req = new AccountOpenRequestDTO();
        req.setCustomerId(1L);
        req.setAccountType(AccountType.SAVINGS);
        req.setInitialDeposit(new BigDecimal("1000.00"));
        Mockito.when(accountService.openAccount(any())).thenReturn(sampleAccount());
        mockMvc.perform(post("/api/accounts").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accountNumber").value("SB-100001"));
    }

    @Test @DisplayName("ACCT-2: null customerId returns 400")
    void openAccount_nullCustomerId_400() throws Exception {
        mockMvc.perform(post("/api/accounts").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"accountType\":\"SAVINGS\"}"))
                .andExpect(status().isBadRequest());
    }

    // GET /api/accounts/{accountId}

    @Test @DisplayName("ACCT-3: get existing account by ID returns 200 with balance")
    void getAccountById_exists_200() throws Exception {
        Mockito.when(accountService.getAccountById(1L)).thenReturn(sampleAccount());
        mockMvc.perform(get("/api/accounts/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accountId").value(1))
                .andExpect(jsonPath("$.balance").value(50000.0));
    }

    @Test @DisplayName("ACCT-4: get non-existent account - service throws, returns 500")
    void getAccountById_notFound_500() throws Exception {
        Mockito.when(accountService.getAccountById(999L)).thenThrow(new RuntimeException("Account not found"));
        mockMvc.perform(get("/api/accounts/999"))
                .andExpect(status().is5xxServerError());
    }

    // GET /api/accounts/customer/{customerId}

    @Test @DisplayName("ACCT-5: get accounts by customer returns list")
    void getAccountsByCustomer_200() throws Exception {
        Mockito.when(accountService.getAccountsByCustomerId(1L)).thenReturn(List.of(sampleAccount()));
        mockMvc.perform(get("/api/accounts/customer/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
    }

    @Test @DisplayName("ACCT-6: customer with no accounts returns empty list")
    void getAccountsByCustomer_empty_200() throws Exception {
        Mockito.when(accountService.getAccountsByCustomerId(99L)).thenReturn(List.of());
        mockMvc.perform(get("/api/accounts/customer/99"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    // GET /api/accounts

    @Test @DisplayName("ACCT-7: list all accounts returns 200 with list")
    void getAllAccounts_200() throws Exception {
        Mockito.when(accountService.getAllAccounts()).thenReturn(List.of(sampleAccount()));
        mockMvc.perform(get("/api/accounts"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
    }

    // POST /api/accounts/{accountId}/deposit

    @Test @DisplayName("ACCT-8: deposit valid amount returns updated balance")
    void deposit_valid_200() throws Exception {
        AccountResponseDTO updated = sampleAccount();
        updated.setBalance(new BigDecimal("51000.00"));
        Mockito.when(accountService.deposit(eq(1L), any())).thenReturn(updated);
        mockMvc.perform(post("/api/accounts/1/deposit").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amount\":1000}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.balance").value(51000.0));
    }

    // POST /api/accounts/{accountId}/withdraw

    @Test @DisplayName("ACCT-9: withdraw within balance returns updated balance")
    void withdraw_valid_200() throws Exception {
        AccountResponseDTO updated = sampleAccount();
        updated.setBalance(new BigDecimal("45000.00"));
        Mockito.when(accountService.withdraw(eq(1L), any())).thenReturn(updated);
        mockMvc.perform(post("/api/accounts/1/withdraw").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"userId\":1,\"password\":\"pass123\",\"amount\":5000}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.balance").value(45000.0));
    }

    @Test @DisplayName("ACCT-10: withdraw exceeds balance - service throws, returns 500")
    void withdraw_insufficientFunds_500() throws Exception {
        Mockito.when(accountService.withdraw(eq(1L), any())).thenThrow(new RuntimeException("Insufficient funds"));
        mockMvc.perform(post("/api/accounts/1/withdraw").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"userId\":1,\"password\":\"pass123\",\"amount\":100000}"))
                .andExpect(status().is5xxServerError());
    }

    // POST /api/accounts/transfer

    @Test @DisplayName("ACCT-11: valid transfer returns updated source account")
    void transfer_valid_200() throws Exception {
        Mockito.when(accountService.transfer(any())).thenReturn(sampleAccount());
        mockMvc.perform(post("/api/accounts/transfer").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"userId\":1,\"password\":\"pass123\",\"senderAccountNumber\":\"SB-100001\",\"receiverAccountNumber\":\"SB-100002\",\"amount\":500}"))
                .andExpect(status().isOk());
    }

    // POST /api/accounts/{accountId}/email-statement

    @Test @DisplayName("ACCT-12: email statement returns confirmation string")
    void emailStatement_200() throws Exception {
        Mockito.doNothing().when(accountService).emailAccountStatement(1L);
        mockMvc.perform(post("/api/accounts/1/email-statement"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("statement")));
    }
}
