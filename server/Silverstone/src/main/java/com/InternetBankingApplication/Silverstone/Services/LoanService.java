package com.InternetBankingApplication.Silverstone.Services;

import java.util.List;

import com.InternetBankingApplication.Silverstone.DTOs.*;

public interface LoanService {

    List<LoanCatalogItemDTO> getLoanCatalog();

    CreditProfileDTO getCreditProfile(Long customerId);

    LoanApplicationResponseDTO applyForLoan(Long customerId, LoanApplicationRequestDTO request);

    LoanRepaymentResponseDTO repayLoan(Long loanId, LoanRepaymentRequestDTO request);

    List<LoanApplicationResponseDTO> getLoansByCustomerId(Long customerId);

    LoanApplicationResponseDTO getLoanById(Long loanId);

    List<LoanRepaymentResponseDTO> getLoanSchedule(Long loanId);
}