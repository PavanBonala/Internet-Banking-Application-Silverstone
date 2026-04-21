package com.InternetBankingApplication.Silverstone.Services;

import java.util.List;

import com.InternetBankingApplication.Silverstone.DTOs.AdminAccountActionResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminAccountResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminAuditLogResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminCardActionResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminCardApplicationResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminCustomerResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminFraudAlertDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminLoanActionResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminLoanResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminModuleStatusDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminOverviewDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminRewardSummaryDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminTransactionDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminTravelBookingDTO;
import com.InternetBankingApplication.Silverstone.DTOs.RewardAccountResponseDTO;

public interface AdminService {
    AdminOverviewDTO getOverview();
    List<AdminCustomerResponseDTO> getCustomers();
    AdminCustomerResponseDTO getCustomer(Long customerId);
    List<AdminAccountResponseDTO> getAccounts();
    AdminAccountActionResponseDTO approveAccount(String accountNumber, String adminUserId);
    AdminAccountActionResponseDTO rejectAccount(String accountNumber, String adminUserId);
    AdminAccountActionResponseDTO suspendAccount(String accountNumber, String adminUserId);
    AdminAccountActionResponseDTO reactivateAccount(String accountNumber, String adminUserId);
    List<AdminTransactionDTO> getTransactions();
    List<AdminFraudAlertDTO> getFraudAlerts();
    AdminFraudAlertDTO resolveFraudAlert(Long fraudAlertId, String adminUserId, String notes);
    List<AdminModuleStatusDTO> getModuleStatus();
    List<AdminAuditLogResponseDTO> getAuditLogs();
    void runFraudScan();

    // Loan management
    List<AdminLoanResponseDTO> getLoans();
    AdminLoanActionResponseDTO approveLoan(Long loanId, String adminUserId);
    AdminLoanActionResponseDTO rejectLoan(Long loanId, String adminUserId);

    // Card application management
    List<AdminCardApplicationResponseDTO> getCardApplications();
    AdminCardActionResponseDTO approveCardApplication(Long applicationId, String adminUserId);
    AdminCardActionResponseDTO rejectCardApplication(Long applicationId, String adminUserId);

    // Rewards management
    List<AdminRewardSummaryDTO> getRewardSummaries();
    RewardAccountResponseDTO awardRewardPoints(Long customerId, Long points, String adminUserId);

    // Travel overview
    List<AdminTravelBookingDTO> getTravelBookings();
}