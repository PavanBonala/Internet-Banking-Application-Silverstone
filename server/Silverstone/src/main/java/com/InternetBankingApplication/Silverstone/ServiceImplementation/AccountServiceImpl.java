package com.InternetBankingApplication.Silverstone.ServiceImplementation;

import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.InternetBankingApplication.Silverstone.DTOs.*;
import com.InternetBankingApplication.Silverstone.Entities.Account;
import com.InternetBankingApplication.Silverstone.Entities.Customer;
import com.InternetBankingApplication.Silverstone.Entities.Transaction;
import com.InternetBankingApplication.Silverstone.Entities.User;
import com.InternetBankingApplication.Silverstone.Enums.AccountStatus;
import com.InternetBankingApplication.Silverstone.Enums.TransactionStatus;
import com.InternetBankingApplication.Silverstone.Enums.TransactionType;
import com.InternetBankingApplication.Silverstone.Exceptions.AccountNotActiveException;
import com.InternetBankingApplication.Silverstone.Exceptions.InsufficientBalanceException;
import com.InternetBankingApplication.Silverstone.Exceptions.InvalidCredentialsException;
import com.InternetBankingApplication.Silverstone.Exceptions.ResourceNotFoundException;
import com.InternetBankingApplication.Silverstone.Repositories.AccountRepository;
import com.InternetBankingApplication.Silverstone.Repositories.CustomerRepository;
import com.InternetBankingApplication.Silverstone.Repositories.TransactionRepository;
import com.InternetBankingApplication.Silverstone.Repositories.UserRepository;
import com.InternetBankingApplication.Silverstone.Services.AccountService;
import com.InternetBankingApplication.Silverstone.Services.EmailService;
import com.InternetBankingApplication.Silverstone.Util.BankingUtil;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AccountServiceImpl implements AccountService {

    private final AccountRepository accountRepository;
    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    @Override
    @Transactional
    public AccountResponseDTO openAccount(AccountOpenRequestDTO request) {
        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + request.getCustomerId()));

        Account account = new Account();
        account.setAccountNumber(generateUniqueAccountNumber());
        account.setAccountType(request.getAccountType());
        account.setBalance(request.getInitialDeposit() != null ? request.getInitialDeposit() : BigDecimal.ZERO);
        account.setStatus(AccountStatus.PENDING);
        account.setLocationType(request.getLocationType());
        account.setCustomer(customer);

        account = accountRepository.save(account);

        if (account.getBalance().compareTo(BigDecimal.ZERO) > 0) {
            saveTransaction(account, null, account.getBalance(), TransactionType.DEPOSIT,
                    "Initial deposit on account opening");
        }

        return toDto(account);
    }

    @Override
    public AccountResponseDTO getAccountById(Long accountId) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found with ID: " + accountId));
        return toDto(account);
    }

    @Override
    public List<AccountResponseDTO> getAccountsByCustomerId(Long customerId) {
        return accountRepository.findByCustomer_CustomerId(customerId)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<AccountResponseDTO> getAllAccounts() {
        return accountRepository.findAll()
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public AccountResponseDTO deposit(Long accountId, DepositRequestDTO request) {
        Account account = getActiveAccount(accountId);

        account.setBalance(account.getBalance().add(request.getAmount()));
        accountRepository.save(account);

        saveTransaction(account, null, request.getAmount(), TransactionType.DEPOSIT, "Cash deposit");

        return toDto(account);
    }

    @Override
    @Transactional
    public AccountResponseDTO withdraw(Long accountId, WithdrawRequestDTO request) {
        User user = userRepository.findByUserId(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + request.getUserId()));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new InvalidCredentialsException("Invalid credentials");
        }

        Account account = getActiveAccount(accountId);

        if (account.getBalance().compareTo(request.getAmount()) < 0) {
            throw new InsufficientBalanceException("Insufficient balance");
        }

        account.setBalance(account.getBalance().subtract(request.getAmount()));
        accountRepository.save(account);

        saveTransaction(account, null, request.getAmount(), TransactionType.WITHDRAWAL, "Cash withdrawal");

        return toDto(account);
    }

    @Override
    @Transactional
    public AccountResponseDTO transfer(TransferRequestDTO request) {
        User user = userRepository.findByUserId(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + request.getUserId()));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new InvalidCredentialsException("Invalid credentials");
        }

        Account sender = accountRepository.findByAccountNumber(request.getSenderAccountNumber())
                .orElseThrow(() -> new ResourceNotFoundException("Sender account not found"));

        Account receiver = accountRepository.findByAccountNumber(request.getReceiverAccountNumber())
                .orElseThrow(() -> new ResourceNotFoundException("Receiver account not found"));

        sender = getActiveAccount(sender.getAccountId());
        receiver = getActiveAccount(receiver.getAccountId());

        if (sender.getBalance().compareTo(request.getAmount()) < 0) {
            throw new InsufficientBalanceException("Insufficient balance");
        }

        sender.setBalance(sender.getBalance().subtract(request.getAmount()));
        receiver.setBalance(receiver.getBalance().add(request.getAmount()));

        accountRepository.save(sender);
        accountRepository.save(receiver);

        saveTransaction(sender, receiver, request.getAmount(), TransactionType.TRANSFER, "Transfer to " + receiver.getAccountNumber());
        saveTransaction(receiver, sender, request.getAmount(), TransactionType.TRANSFER, "Transfer from " + sender.getAccountNumber());

        return toDto(sender);
    }

    @Override
    public List<TransactionResponseDTO> getTransactionsByAccountNumber(String accountNumber) {
        return transactionRepository.findByAccount_AccountNumberOrderByTimestampDesc(accountNumber)
                .stream()
                .map(this::toTransactionDto)
                .collect(Collectors.toList());
    }

    private Account getActiveAccount(Long accountId) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found with ID: " + accountId));

        if (account.getStatus() != AccountStatus.ACTIVE) {
            throw new AccountNotActiveException("Account is not active");
        }

        return account;
    }

    private String generateUniqueAccountNumber() {
        String accountNumber;
        do {
            accountNumber = BankingUtil.generateAccountNumber();
        } while (accountRepository.existsByAccountNumber(accountNumber));
        return accountNumber;
    }

    private void saveTransaction(Account account, Account counterparty, BigDecimal amount, TransactionType type, String description) {
        Transaction transaction = new Transaction();
        transaction.setReferenceId(BankingUtil.generateReferenceId());
        transaction.setAmount(amount);
        transaction.setTransactionType(type);
        transaction.setTransactionStatus(TransactionStatus.COMPLETED);
        transaction.setDescription(description);
        transaction.setAccount(account);
        transaction.setCounterpartyAccount(counterparty);
        transactionRepository.save(transaction);
    }

    @Override
    public void recordTransaction(Long accountId, BigDecimal amount, TransactionType type, String description) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found with ID: " + accountId));
        saveTransaction(account, null, amount, type, description);
    }

    private AccountResponseDTO toDto(Account account) {
        return new AccountResponseDTO(
                account.getAccountId(),
                account.getAccountNumber(),
                account.getBalance(),
                account.getAccountType(),
                account.getStatus(),
                account.getCustomer().getCustomerId(),
                account.getCustomer().getCustomerName(),
                account.getLocationType()
        );
    }

    private TransactionResponseDTO toTransactionDto(Transaction transaction) {
        return new TransactionResponseDTO(
                transaction.getReferenceId(),
                transaction.getAmount(),
                transaction.getTransactionType(),
                transaction.getTransactionStatus(),
                transaction.getDescription(),
                transaction.getTimestamp()
        );
    }

    @Override
    public void emailAccountStatement(Long accountId) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found: " + accountId));

        Customer customer = account.getCustomer();
        List<Transaction> txList = transactionRepository
                .findByAccount_AccountNumberOrderByTimestampDesc(account.getAccountNumber());

        DateTimeFormatter dtf = DateTimeFormatter.ofPattern("dd MMM yyyy, HH:mm");
        DateTimeFormatter dateFmt = DateTimeFormatter.ofPattern("dd MMM yyyy");

        // Period
        String periodStart = txList.isEmpty() ? "—" : txList.get(txList.size() - 1).getTimestamp().format(dateFmt);
        String periodEnd   = txList.isEmpty() ? "—" : txList.get(0).getTimestamp().format(dateFmt);
        String period = periodStart.equals(periodEnd) ? periodStart : periodStart + " to " + periodEnd;

        // Balances
        BigDecimal totalCredits = txList.stream()
                .filter(t -> t.getTransactionType() != null &&
                        ("DEPOSIT".equals(t.getTransactionType().name()) || "INTEREST".equals(t.getTransactionType().name())))
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalDebits = txList.stream()
                .filter(t -> t.getTransactionType() != null &&
                        ("WITHDRAWAL".equals(t.getTransactionType().name()) || "PAYMENT".equals(t.getTransactionType().name())))
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal closingBalance = account.getBalance();
        BigDecimal openingBalance = closingBalance.subtract(totalCredits).add(totalDebits);

        // Transaction rows
        List<Map<String, String>> txRows = new ArrayList<>();
        for (Transaction tx : txList) {
            Map<String, String> row = new HashMap<>();
            row.put("date",        tx.getTimestamp().format(dtf));
            row.put("referenceId", tx.getReferenceId());
            row.put("description", tx.getDescription());
            row.put("type",        tx.getTransactionType() != null ? tx.getTransactionType().name() : "—");
            row.put("amount",      String.format("%,.2f", tx.getAmount()));
            txRows.add(row);
        }

        emailService.sendAccountStatementEmail(
                customer.getEmailId(),
                customer.getCustomerName(),
                account.getAccountNumber(),
                account.getAccountType().name(),
                "Main Branch",
                "SLVR0001001",
                period,
                String.format("%,.2f", openingBalance),
                String.format("%,.2f", closingBalance),
                String.format("%,.2f", totalCredits),
                String.format("%,.2f", totalDebits),
                txRows
        );
    }
}