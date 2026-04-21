package com.InternetBankingApplication.Silverstone.Controllers;

import com.InternetBankingApplication.Silverstone.Config.SecurityConfig;
import com.InternetBankingApplication.Silverstone.DTOs.BillPaymentRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.BillPaymentResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.BillerResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.ScheduledPaymentRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.ScheduledPaymentResponseDTO;
import com.InternetBankingApplication.Silverstone.Enums.BillerCategory;
import com.InternetBankingApplication.Silverstone.Enums.BillPaymentStatus;
import com.InternetBankingApplication.Silverstone.Enums.PaymentFrequency;
import com.InternetBankingApplication.Silverstone.Enums.ScheduledPaymentStatus;
import com.InternetBankingApplication.Silverstone.Services.BillPaymentService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.data.jpa.mapping.JpaMetamodelMappingContext;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ScheduledPaymentController.class)
@MockBean(JpaMetamodelMappingContext.class)
@Import(SecurityConfig.class)
@DisplayName("Scheduled Payment Controller Tests")
class ScheduledPaymentControllerTest {

    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;
    @MockBean BillPaymentService billPaymentService;

    private BillerResponseDTO sampleBiller() {
        return new BillerResponseDTO(1L, "TATA-POWER", "Tata Power", BillerCategory.UTILITIES,
                "Consumer Number", "^[0-9]{10}$", true, "Tata Power electricity biller");
    }

    private BillPaymentResponseDTO samplePayment() {
        BillPaymentResponseDTO dto = new BillPaymentResponseDTO();
        dto.setPaymentId(1L);
        dto.setReferenceNumber("PAY-001");
        dto.setCustomerId(10L);
        dto.setAccountId(2L);
        dto.setAccountNumber("SB-DEMO-001");
        dto.setBillerId(1L);
        dto.setBillerName("Tata Power");
        dto.setBillerCategory("UTILITIES");
        dto.setConsumerNumber("1234567890");
        dto.setAmount(new BigDecimal("1500.00"));
        dto.setStatus(BillPaymentStatus.SUCCESS);
        dto.setPaymentDate(LocalDateTime.now());
        return dto;
    }

    private ScheduledPaymentResponseDTO sampleScheduled() {
        ScheduledPaymentResponseDTO dto = new ScheduledPaymentResponseDTO();
        dto.setScheduledPaymentId(1L);
        dto.setCustomerId(10L);
        dto.setAccountId(2L);
        dto.setAccountNumber("SB-DEMO-001");
        dto.setBillerId(1L);
        dto.setBillerName("Tata Power");
        dto.setConsumerNumber("1234567890");
        dto.setAmount(new BigDecimal("1500.00"));
        dto.setFrequency(PaymentFrequency.MONTHLY);
        dto.setStartDate(LocalDate.now());
        dto.setNextExecutionDate(LocalDate.now().plusMonths(1));
        dto.setStatus(ScheduledPaymentStatus.ACTIVE);
        dto.setAutoPay(true);
        dto.setReminderDaysBefore(2);
        return dto;
    }

    private BillPaymentRequestDTO validPayBillRequest() {
        BillPaymentRequestDTO req = new BillPaymentRequestDTO();
        req.setAccountId(2L);
        req.setBillerId(1L);
        req.setConsumerNumber("1234567890");
        req.setAmount(new BigDecimal("1500.00"));
        return req;
    }

    private ScheduledPaymentRequestDTO validScheduledRequest() {
        ScheduledPaymentRequestDTO req = new ScheduledPaymentRequestDTO();
        req.setAccountId(2L);
        req.setBillerId(1L);
        req.setConsumerNumber("1234567890");
        req.setAmount(new BigDecimal("1500.00"));
        req.setFrequency(PaymentFrequency.MONTHLY);
        req.setStartDate(LocalDate.now().plusDays(1));
        req.setAutoPay(true);
        return req;
    }

    // ── GET /api/payments/billers ─────────────────────────────────────────

    @Test
    @DisplayName("PAY-1: get biller catalog returns 200 with list")
    void getBillers_200() throws Exception {
        Mockito.when(billPaymentService.getBillers()).thenReturn(List.of(sampleBiller()));
        mockMvc.perform(get("/api/payments/billers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].code").value("TATA-POWER"))
                .andExpect(jsonPath("$[0].category").value("UTILITIES"));
    }

    @Test
    @DisplayName("PAY-2: get billers returns empty list when no billers configured")
    void getBillers_empty_200() throws Exception {
        Mockito.when(billPaymentService.getBillers()).thenReturn(List.of());
        mockMvc.perform(get("/api/payments/billers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    // ── GET /api/payments/billers/{code} ──────────────────────────────────

    @Test
    @DisplayName("PAY-3: get biller by valid code returns 200")
    void getBillerByCode_valid_200() throws Exception {
        Mockito.when(billPaymentService.getBillerByCode("TATA-POWER")).thenReturn(sampleBiller());
        mockMvc.perform(get("/api/payments/billers/TATA-POWER"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Tata Power"))
                .andExpect(jsonPath("$.active").value(true));
    }

    @Test
    @DisplayName("PAY-4: get biller by unknown code propagates exception")
    void getBillerByCode_notFound_500() throws Exception {
        Mockito.when(billPaymentService.getBillerByCode("UNKNOWN"))
                .thenThrow(new RuntimeException("Biller not found"));
        mockMvc.perform(get("/api/payments/billers/UNKNOWN"))
                .andExpect(status().is5xxServerError());
    }

    // ── POST /api/payments/pay/{customerId} ───────────────────────────────

    @Test
    @DisplayName("PAY-5: pay bill with valid request returns 200 with SUCCESS status")
    void payBill_valid_200() throws Exception {
        Mockito.when(billPaymentService.payBill(eq(10L), any())).thenReturn(samplePayment());
        mockMvc.perform(post("/api/payments/pay/10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validPayBillRequest())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SUCCESS"))
                .andExpect(jsonPath("$.referenceNumber").value("PAY-001"))
                .andExpect(jsonPath("$.amount").value(1500.00));
    }

    @Test
    @DisplayName("PAY-6: pay bill with missing amount returns 400")
    void payBill_missingAmount_400() throws Exception {
        BillPaymentRequestDTO req = validPayBillRequest();
        req.setAmount(null);
        mockMvc.perform(post("/api/payments/pay/10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("PAY-7: pay bill with missing consumer number returns 400")
    void payBill_missingConsumerNumber_400() throws Exception {
        BillPaymentRequestDTO req = validPayBillRequest();
        req.setConsumerNumber(null);
        mockMvc.perform(post("/api/payments/pay/10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("PAY-8: pay bill with zero amount returns 400")
    void payBill_zeroAmount_400() throws Exception {
        BillPaymentRequestDTO req = validPayBillRequest();
        req.setAmount(BigDecimal.ZERO);
        mockMvc.perform(post("/api/payments/pay/10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    // ── POST /api/payments/scheduled/{customerId} ─────────────────────────

    @Test
    @DisplayName("PAY-9: create scheduled payment with valid request returns 200")
    void createScheduledPayment_valid_200() throws Exception {
        Mockito.when(billPaymentService.createScheduledPayment(eq(10L), any()))
                .thenReturn(sampleScheduled());
        mockMvc.perform(post("/api/payments/scheduled/10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validScheduledRequest())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.frequency").value("MONTHLY"))
                .andExpect(jsonPath("$.status").value("ACTIVE"))
                .andExpect(jsonPath("$.autoPay").value(true));
    }

    @Test
    @DisplayName("PAY-10: create scheduled payment with missing frequency returns 400")
    void createScheduledPayment_missingFrequency_400() throws Exception {
        ScheduledPaymentRequestDTO req = validScheduledRequest();
        req.setFrequency(null);
        mockMvc.perform(post("/api/payments/scheduled/10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("PAY-11: create scheduled payment with missing start date returns 400")
    void createScheduledPayment_missingStartDate_400() throws Exception {
        ScheduledPaymentRequestDTO req = validScheduledRequest();
        req.setStartDate(null);
        mockMvc.perform(post("/api/payments/scheduled/10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    // ── GET /api/payments/scheduled/{customerId} ──────────────────────────

    @Test
    @DisplayName("PAY-12: get scheduled payments for customer returns 200 with list")
    void getScheduledPayments_200() throws Exception {
        Mockito.when(billPaymentService.getScheduledPayments(10L))
                .thenReturn(List.of(sampleScheduled()));
        mockMvc.perform(get("/api/payments/scheduled/10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].billerName").value("Tata Power"));
    }

    // ── GET /api/payments/scheduled/{customerId}/due-soon ─────────────────

    @Test
    @DisplayName("PAY-13: get due-soon scheduled payments returns 200")
    void getDueSoonScheduledPayments_200() throws Exception {
        Mockito.when(billPaymentService.getDueSoonScheduledPayments(10L))
                .thenReturn(List.of(sampleScheduled()));
        mockMvc.perform(get("/api/payments/scheduled/10/due-soon"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
    }

    // ── DELETE /api/payments/scheduled/{paymentId} ────────────────────────

    @Test
    @DisplayName("PAY-14: cancel scheduled payment returns 200 with CANCELLED status")
    void cancelScheduledPayment_200() throws Exception {
        ScheduledPaymentResponseDTO cancelled = sampleScheduled();
        cancelled.setStatus(ScheduledPaymentStatus.CANCELLED);
        Mockito.when(billPaymentService.cancelScheduledPayment(1L)).thenReturn(cancelled);
        mockMvc.perform(delete("/api/payments/scheduled/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));
    }

    // ── POST /api/payments/scheduled/{paymentId}/pause ────────────────────

    @Test
    @DisplayName("PAY-15: pause scheduled payment returns 200 with PAUSED status")
    void pauseScheduledPayment_200() throws Exception {
        ScheduledPaymentResponseDTO paused = sampleScheduled();
        paused.setStatus(ScheduledPaymentStatus.PAUSED);
        Mockito.when(billPaymentService.pauseScheduledPayment(1L)).thenReturn(paused);
        mockMvc.perform(post("/api/payments/scheduled/1/pause"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PAUSED"));
    }

    // ── POST /api/payments/scheduled/{paymentId}/resume ───────────────────

    @Test
    @DisplayName("PAY-16: resume paused payment returns 200 with ACTIVE status")
    void resumeScheduledPayment_200() throws Exception {
        ScheduledPaymentResponseDTO resumed = sampleScheduled();
        resumed.setStatus(ScheduledPaymentStatus.ACTIVE);
        Mockito.when(billPaymentService.resumeScheduledPayment(1L)).thenReturn(resumed);
        mockMvc.perform(post("/api/payments/scheduled/1/resume"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACTIVE"));
    }

    // ── GET /api/payments/history/{customerId} ────────────────────────────

    @Test
    @DisplayName("PAY-17: get payment history for customer returns 200 with history list")
    void getPaymentHistory_200() throws Exception {
        Mockito.when(billPaymentService.getPaymentHistory(10L))
                .thenReturn(List.of(samplePayment()));
        mockMvc.perform(get("/api/payments/history/10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].referenceNumber").value("PAY-001"))
                .andExpect(jsonPath("$[0].status").value("SUCCESS"));
    }

    @Test
    @DisplayName("PAY-18: get payment history returns empty list for customer with no history")
    void getPaymentHistory_empty_200() throws Exception {
        Mockito.when(billPaymentService.getPaymentHistory(77L)).thenReturn(List.of());
        mockMvc.perform(get("/api/payments/history/77"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }
}
