package com.InternetBankingApplication.Silverstone.Services;

import java.util.List;

import com.InternetBankingApplication.Silverstone.DTOs.*;

public interface AccountService {

    AccountResponseDTO openAccount(AccountOpenRequestDTO request);

    AccountResponseDTO getAccountById(Long accountId);

    List<AccountResponseDTO> getAccountsByCustomerId(Long customerId);

    List<AccountResponseDTO> getAllAccounts();

    AccountResponseDTO deposit(Long accountId, DepositRequestDTO request);

    AccountResponseDTO withdraw(Long accountId, WithdrawRequestDTO request);

    AccountResponseDTO transfer(TransferRequestDTO request);

    List<TransactionResponseDTO> getTransactionsByAccountNumber(String accountNumber);

    /** Email the full account statement to the customer's registered email. */
    void emailAccountStatement(Long accountId);
}
