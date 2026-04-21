package com.InternetBankingApplication.Silverstone.Services;

import java.util.List;

import com.InternetBankingApplication.Silverstone.DTOs.BillPaymentRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.BillPaymentResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.BillerResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.ScheduledPaymentRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.ScheduledPaymentResponseDTO;

public interface BillPaymentService {

    List<BillerResponseDTO> getBillers();

    BillerResponseDTO getBillerByCode(String code);

    BillPaymentResponseDTO payBill(Long customerId, BillPaymentRequestDTO request);

    ScheduledPaymentResponseDTO createScheduledPayment(Long customerId, ScheduledPaymentRequestDTO request);

    List<ScheduledPaymentResponseDTO> getScheduledPayments(Long customerId);

    List<ScheduledPaymentResponseDTO> getDueSoonScheduledPayments(Long customerId);

    ScheduledPaymentResponseDTO cancelScheduledPayment(Long scheduledPaymentId);

    ScheduledPaymentResponseDTO pauseScheduledPayment(Long scheduledPaymentId);

    ScheduledPaymentResponseDTO resumeScheduledPayment(Long scheduledPaymentId);

    List<BillPaymentResponseDTO> getPaymentHistory(Long customerId);

    void runDueScheduledPayments();
}