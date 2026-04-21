package com.InternetBankingApplication.Silverstone.Services;

import java.util.List;

import com.InternetBankingApplication.Silverstone.DTOs.AdminAccountActionResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminAccountResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminAuditLogResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminCustomerResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminFraudAlertDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminModuleStatusDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminOverviewDTO;
import com.InternetBankingApplication.Silverstone.DTOs.AdminTransactionDTO;

public interface AdminService {
    AdminOverviewDTO getOverview();
    List<AdminCustomerResponseDTO> getCustomers();
    AdminCustomerResponseDTO getCustomer(Long customerId);
    List<AdminAccountResponseDTO> getAccounts();
    AdminAccountActionResponseDTO approveAccount(String accountNumber, String adminUserId);
    AdminAccountActionResponseDTO rejectAccount(String accountNumber, String adminUserId);
    AdminAccountActionResponseDTO suspendAccount(String accountNumber, String adminUserId);
    List<AdminTransactionDTO> getTransactions();
    List<AdminFraudAlertDTO> getFraudAlerts();
    AdminFraudAlertDTO resolveFraudAlert(Long fraudAlertId, String adminUserId, String notes);
    List<AdminModuleStatusDTO> getModuleStatus();
    List<AdminAuditLogResponseDTO> getAuditLogs();
    void runFraudScan();
}