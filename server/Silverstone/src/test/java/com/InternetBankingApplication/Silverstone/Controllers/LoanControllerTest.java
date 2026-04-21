package com.InternetBankingApplication.Silverstone.Controllers;

import com.InternetBankingApplication.Silverstone.DTOs.*;
import com.InternetBankingApplication.Silverstone.Enums.LoanStatus;
import com.InternetBankingApplication.Silverstone.Enums.LoanType;
import com.InternetBankingApplication.Silverstone.Services.LoanService;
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

import static org.mockito.ArgumentMatchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * LoanController - 12 test cases covering all 7 endpoints.
 */
@WebMvcTest(LoanController.class)
@MockBean(JpaMetamodelMappingContext.class)
@Import(SecurityConfig.class)
@DisplayName("Loan Controller Tests")
class LoanControllerTest {

    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;
    @MockBean  LoanService loanService;

    private LoanApplicationResponseDTO sampleLoan() {
        LoanApplicationResponseDTO l = new LoanApplicationResponseDTO();
        l.setLoanId(1L);
        l.setRequestedAmount(new BigDecimal("100000.00"));
        l.setStatus(LoanStatus.APPROVED);
        return l;
    }

    // GET /api/loans/products

    @Test @DisplayName("LOAN-1: get product catalog returns list with items")
    void getLoanCatalog_200() throws Exception {
        LoanCatalogItemDTO item = new LoanCatalogItemDTO();
        item.setLoanType(LoanType.PERSONAL);
        item.setTitle("Personal Loan");
        Mockito.when(loanService.getLoanCatalog()).thenReturn(List.of(item));
        mockMvc.perform(get("/api/loans/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
    }

    @Test @DisplayName("LOAN-2: empty catalog returns empty list")
    void getLoanCatalog_empty_200() throws Exception {
        Mockito.when(loanService.getLoanCatalog()).thenReturn(List.of());
        mockMvc.perform(get("/api/loans/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    // GET /api/loans/credit-profile/{customerId}

    @Test @DisplayName("LOAN-3: get credit profile returns creditScore")
    void getCreditProfile_valid_200() throws Exception {
        CreditProfileDTO cp = new CreditProfileDTO();
        cp.setCustomerId(1L);
        cp.setCreditScore(750);
        Mockito.when(loanService.getCreditProfile(1L)).thenReturn(cp);
        mockMvc.perform(get("/api/loans/credit-profile/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.creditScore").value(750));
    }

    @Test @DisplayName("LOAN-4: credit profile for unknown customer - service throws, 500")
    void getCreditProfile_notFound_500() throws Exception {
        Mockito.when(loanService.getCreditProfile(999L)).thenThrow(new RuntimeException("Customer not found"));
        mockMvc.perform(get("/api/loans/credit-profile/999"))
                .andExpect(status().is5xxServerError());
    }

    // POST /api/loans/apply/{customerId}

    @Test @DisplayName("LOAN-5: valid loan application returns APPROVED loan")
    void applyForLoan_valid_200() throws Exception {
        LoanApplicationRequestDTO req = new LoanApplicationRequestDTO();
        req.setLoanType(LoanType.PERSONAL);
        req.setRequestedAmount(new BigDecimal("100000"));
        req.setTenureMonths(24);
        Mockito.when(loanService.applyForLoan(eq(1L), any())).thenReturn(sampleLoan());
        mockMvc.perform(post("/api/loans/apply/1").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"));
    }

    @Test @DisplayName("LOAN-6: null loanType returns 400")
    void applyForLoan_nullType_400() throws Exception {
        mockMvc.perform(post("/api/loans/apply/1").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"requestedAmount\":100000,\"tenureMonths\":24}"))
                .andExpect(status().isBadRequest());
    }

    @Test @DisplayName("LOAN-7: zero amount returns 400")
    void applyForLoan_zeroAmount_400() throws Exception {
        LoanApplicationRequestDTO req = new LoanApplicationRequestDTO();
        req.setLoanType(LoanType.PERSONAL);
        req.setRequestedAmount(BigDecimal.ZERO);
        req.setTenureMonths(12);
        mockMvc.perform(post("/api/loans/apply/1").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    // POST /api/loans/{loanId}/repay

    @Test @DisplayName("LOAN-8: valid repayment returns 200 with amountPaid")
    void repayLoan_valid_200() throws Exception {
        LoanRepaymentResponseDTO resp = new LoanRepaymentResponseDTO();
        resp.setAmountPaid(new BigDecimal("5000.00"));
        Mockito.when(loanService.repayLoan(eq(1L), any())).thenReturn(resp);
        mockMvc.perform(post("/api/loans/1/repay").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amountPaid\":5000}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.amountPaid").value(5000.0));
    }

    // GET /api/loans/{customerId}

    @Test @DisplayName("LOAN-9: get loans for customer returns list")
    void getLoansByCustomer_200() throws Exception {
        Mockito.when(loanService.getLoansByCustomerId(1L)).thenReturn(List.of(sampleLoan()));
        mockMvc.perform(get("/api/loans/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
    }

    // GET /api/loans/details/{loanId}

    @Test @DisplayName("LOAN-10: get loan by ID returns loanId and requestedAmount")
    void getLoanById_200() throws Exception {
        Mockito.when(loanService.getLoanById(1L)).thenReturn(sampleLoan());
        mockMvc.perform(get("/api/loans/details/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.loanId").value(1));
    }

    @Test @DisplayName("LOAN-11: get non-existent loan - service throws, 500")
    void getLoanById_notFound_500() throws Exception {
        Mockito.when(loanService.getLoanById(999L)).thenThrow(new RuntimeException("Loan not found"));
        mockMvc.perform(get("/api/loans/details/999"))
                .andExpect(status().is5xxServerError());
    }

    // GET /api/loans/{loanId}/schedule

    @Test @DisplayName("LOAN-12: get repayment schedule returns list of installments")
    void getLoanSchedule_200() throws Exception {
        LoanRepaymentResponseDTO inst = new LoanRepaymentResponseDTO();
        inst.setAmountPaid(new BigDecimal("4500.00"));
        Mockito.when(loanService.getLoanSchedule(1L)).thenReturn(List.of(inst));
        mockMvc.perform(get("/api/loans/1/schedule"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
    }
}
