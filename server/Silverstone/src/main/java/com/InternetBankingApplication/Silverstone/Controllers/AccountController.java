package com.InternetBankingApplication.Silverstone.Controllers;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import com.InternetBankingApplication.Silverstone.DTOs.*;
import com.InternetBankingApplication.Silverstone.Services.AccountService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/accounts")
@RequiredArgsConstructor
@Validated
@Tag(name = "Account APIs", description = "Account opening, deposit, withdrawal, and transfer")
public class AccountController {

    private final AccountService accountService;

    @Operation(summary = "Open a new account")
    @PostMapping
    public ResponseEntity<AccountResponseDTO> openAccount(@Valid @RequestBody AccountOpenRequestDTO request) {
        return ResponseEntity.ok(accountService.openAccount(request));
    }

    @Operation(summary = "Get account details by ID")
    @GetMapping("/{accountId}")
    public ResponseEntity<AccountResponseDTO> getAccountById(@PathVariable Long accountId) {
        return ResponseEntity.ok(accountService.getAccountById(accountId));
    }

    @Operation(summary = "Get all accounts for a customer")
    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<AccountResponseDTO>> getAccountsByCustomerId(@PathVariable Long customerId) {
        return ResponseEntity.ok(accountService.getAccountsByCustomerId(customerId));
    }

    @Operation(summary = "List all accounts")
    @GetMapping
    public ResponseEntity<List<AccountResponseDTO>> getAllAccounts() {
        return ResponseEntity.ok(accountService.getAllAccounts());
    }

    @Operation(summary = "Deposit money")
    @PostMapping("/{accountId}/deposit")
    public ResponseEntity<AccountResponseDTO> deposit(
            @PathVariable Long accountId,
            @Valid @RequestBody DepositRequestDTO request) {
        return ResponseEntity.ok(accountService.deposit(accountId, request));
    }

    @Operation(summary = "Withdraw money")
    @PostMapping("/{accountId}/withdraw")
    public ResponseEntity<AccountResponseDTO> withdraw(
            @PathVariable Long accountId,
            @Valid @RequestBody WithdrawRequestDTO request) {
        return ResponseEntity.ok(accountService.withdraw(accountId, request));
    }

    @Operation(summary = "Transfer money")
    @PostMapping("/transfer")
    public ResponseEntity<AccountResponseDTO> transfer(@Valid @RequestBody TransferRequestDTO request) {
        return ResponseEntity.ok(accountService.transfer(request));
    }

    @Operation(summary = "Get transaction history for account number")
    @GetMapping("/{accountNumber}/transactions")
    public ResponseEntity<List<TransactionResponseDTO>> getTransactionsByAccountNumber(
            @PathVariable String accountNumber) {
        return ResponseEntity.ok(accountService.getTransactionsByAccountNumber(accountNumber));
    }

    @Operation(summary = "Email account statement to customer's registered email")
    @PostMapping("/{accountId}/email-statement")
    public ResponseEntity<String> emailAccountStatement(@PathVariable Long accountId) {
        accountService.emailAccountStatement(accountId);
        return ResponseEntity.ok("Account statement dispatched to your registered email address.");
    }
}