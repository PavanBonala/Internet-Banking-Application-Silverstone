package com.InternetBankingApplication.Silverstone.Services;

import java.math.BigDecimal;
import java.util.List;

import com.InternetBankingApplication.Silverstone.DTOs.*;
import com.InternetBankingApplication.Silverstone.Enums.TransactionType;

public interface AccountService {

    AccountResponseDTO openAccount(AccountOpenRequestDTO request);

    AccountResponseDTO getAccountById(Long accountId);

    List<AccountResponseDTO> getAccountsByCustomerId(Long customerId);

    List<AccountResponseDTO> getAllAccounts();

    AccountResponseDTO deposit(Long accountId, DepositRequestDTO request);

    AccountResponseDTO withdraw(Long accountId, WithdrawRequestDTO request);

    AccountResponseDTO transfer(TransferRequestDTO request);

    List<TransactionResponseDTO> getTransactionsByAccountNumber(String accountNumber);

    /** Record an arbitrary transaction against an account (used by other services). */
    void recordTransaction(Long accountId, BigDecimal amount, TransactionType type, String description);

    /** Email the full account statement to the customer's registered email. */
    void emailAccountStatement(Long accountId);
}
