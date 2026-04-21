package com.InternetBankingApplication.Silverstone.ServiceImplementation;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.InternetBankingApplication.Silverstone.DTOs.RewardAccountResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.RewardEarnRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.RewardRedeemRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.RewardRedemptionCatalogResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.RewardRedemptionResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.RewardRuleResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.RewardTransactionResponseDTO;
import com.InternetBankingApplication.Silverstone.Entities.Account;
import com.InternetBankingApplication.Silverstone.Entities.Customer;
import com.InternetBankingApplication.Silverstone.Entities.RewardAccount;
import com.InternetBankingApplication.Silverstone.Entities.RewardRedemption;
import com.InternetBankingApplication.Silverstone.Entities.RewardRedemptionCatalog;
import com.InternetBankingApplication.Silverstone.Entities.RewardRule;
import com.InternetBankingApplication.Silverstone.Entities.RewardTransaction;
import com.InternetBankingApplication.Silverstone.Enums.AccountStatus;
import com.InternetBankingApplication.Silverstone.Enums.RewardRedemptionStatus;
import com.InternetBankingApplication.Silverstone.Enums.RewardRedemptionType;
import com.InternetBankingApplication.Silverstone.Enums.RewardSourceType;
import com.InternetBankingApplication.Silverstone.Enums.RewardTier;
import com.InternetBankingApplication.Silverstone.Enums.RewardTransactionType;
import com.InternetBankingApplication.Silverstone.Exceptions.AccountNotActiveException;
import com.InternetBankingApplication.Silverstone.Exceptions.InsufficientBalanceException;
import com.InternetBankingApplication.Silverstone.Exceptions.ResourceNotFoundException;
import com.InternetBankingApplication.Silverstone.Repositories.AccountRepository;
import com.InternetBankingApplication.Silverstone.Repositories.CustomerRepository;
import com.InternetBankingApplication.Silverstone.Repositories.RewardAccountRepository;
import com.InternetBankingApplication.Silverstone.Repositories.RewardRedemptionCatalogRepository;
import com.InternetBankingApplication.Silverstone.Repositories.RewardRedemptionRepository;
import com.InternetBankingApplication.Silverstone.Repositories.RewardRuleRepository;
import com.InternetBankingApplication.Silverstone.Repositories.RewardTransactionRepository;
import com.InternetBankingApplication.Silverstone.Services.RewardService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RewardServiceImpl implements RewardService {

    private static final long POINTS_TO_CASH_RATE_DIVISOR = 100L;
    private static final long STEP_UP_THRESHOLD_POINTS = 10_000L;

    private final RewardAccountRepository rewardAccountRepository;
    private final RewardTransactionRepository rewardTransactionRepository;
    private final RewardRuleRepository rewardRuleRepository;
    private final RewardRedemptionCatalogRepository rewardRedemptionCatalogRepository;
    private final RewardRedemptionRepository rewardRedemptionRepository;
    private final CustomerRepository customerRepository;
    private final AccountRepository accountRepository;

    @Override
    @Transactional
    public RewardAccountResponseDTO getOrCreateRewardAccount(Long customerId) {
        RewardAccount account = rewardAccountRepository.findByCustomer_CustomerId(customerId)
                .orElseGet(() -> {
                    Customer customer = customerRepository.findById(customerId)
                            .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + customerId));
                    RewardAccount created = new RewardAccount();
                    created.setCustomer(customer);
                    created.setAvailablePoints(0L);
                    created.setPendingPoints(0L);
                    created.setLifetimeEarnedPoints(0L);
                    created.setTier(RewardTier.SILVER);
                    created.setActive(true);
                    created.setLastActivityAt(LocalDateTime.now());
                    return rewardAccountRepository.save(created);
                });

        return toAccountDto(account);
    }

    @Override
    @Transactional(readOnly = true)
    public RewardAccountResponseDTO getRewardBalance(Long customerId) {
        RewardAccount account = rewardAccountRepository.findByCustomer_CustomerId(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Reward account not found for customer ID: " + customerId));
        return toAccountDto(account);
    }

    @Override
    @Transactional
    public RewardAccountResponseDTO addRewardPoints(Long customerId, RewardEarnRequestDTO request) {
        RewardAccount rewardAccount = getOrCreateRewardAccountEntity(customerId);

        long points = request.getPoints();
        rewardAccount.setLifetimeEarnedPoints(rewardAccount.getLifetimeEarnedPoints() + points);
        rewardAccount.setLastActivityAt(LocalDateTime.now());

        RewardTransaction transaction = new RewardTransaction();
        transaction.setRewardAccount(rewardAccount);
        transaction.setTransactionType(request.isPending() ? RewardTransactionType.PENDING_EARNED : RewardTransactionType.EARNED);
        transaction.setSourceType(request.getSourceType());
        transaction.setPointsChange(points);
        transaction.setRemainingPoints(points);
        transaction.setPending(request.isPending());
        transaction.setPostedAt(LocalDateTime.now());
        transaction.setExpiryDate(LocalDateTime.now().plusYears(3));
        transaction.setDescription(request.getDescription());
        transaction.setSourceReference(request.getSourceReference());
        transaction.setMetaReference(request.getCategoryOrTag());

        if (request.isPending()) {
            rewardAccount.setPendingPoints(rewardAccount.getPendingPoints() + points);
        } else {
            rewardAccount.setAvailablePoints(rewardAccount.getAvailablePoints() + points);
        }

        updateTier(rewardAccount);
        rewardAccountRepository.save(rewardAccount);
        rewardTransactionRepository.save(transaction);

        return toAccountDto(rewardAccount);
    }

    @Override
    @Transactional
    public RewardAccountResponseDTO releasePendingPoints(Long customerId) {
        RewardAccount rewardAccount = getOrCreateRewardAccountEntity(customerId);

        if (rewardAccount.getPendingPoints() <= 0) {
            return toAccountDto(rewardAccount);
        }

        long pending = rewardAccount.getPendingPoints();
        rewardAccount.setPendingPoints(0L);
        rewardAccount.setAvailablePoints(rewardAccount.getAvailablePoints() + pending);
        rewardAccount.setLastActivityAt(LocalDateTime.now());

        RewardTransaction transaction = new RewardTransaction();
        transaction.setRewardAccount(rewardAccount);
        transaction.setTransactionType(RewardTransactionType.PENDING_RELEASED);
        transaction.setSourceType(RewardSourceType.CARD_SPEND);
        transaction.setPointsChange(pending);
        transaction.setRemainingPoints(0L);
        transaction.setPending(false);
        transaction.setPostedAt(LocalDateTime.now());
        transaction.setExpiryDate(LocalDateTime.now().plusYears(3));
        transaction.setDescription("Pending points released");
        transaction.setSourceReference("statement-cycle");
        transaction.setMetaReference("release-pending");

        rewardAccountRepository.save(rewardAccount);
        rewardTransactionRepository.save(transaction);

        return toAccountDto(rewardAccount);
    }

    @Override
    @Transactional(readOnly = true)
    public List<RewardTransactionResponseDTO> getRewardHistory(Long customerId) {
        RewardAccount rewardAccount = getOrCreateRewardAccountEntity(customerId);
        return rewardTransactionRepository.findByRewardAccount_RewardAccountIdOrderByPostedAtDesc(rewardAccount.getRewardAccountId())
                .stream()
                .map(this::toTransactionDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<RewardRedemptionCatalogResponseDTO> getCatalog() {
        return rewardRedemptionCatalogRepository.findByActiveTrueOrderByDisplayOrderAscTitleAsc()
                .stream()
                .map(this::toCatalogDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<RewardRuleResponseDTO> getRules() {
        return rewardRuleRepository.findByActiveTrueOrderByCategoryOrTagAsc()
                .stream()
                .map(this::toRuleDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public RewardRedemptionResponseDTO redeemRewards(RewardRedeemRequestDTO request) {
        RewardAccount rewardAccount = getOrCreateRewardAccountEntity(request.getCustomerId());
        RewardRedemptionCatalog catalog = rewardRedemptionCatalogRepository.findById(request.getCatalogId())
                .orElseThrow(() -> new ResourceNotFoundException("Redemption catalog item not found with ID: " + request.getCatalogId()));

        int quantity = request.getQuantity() == null || request.getQuantity() < 1 ? 1 : request.getQuantity();
        long totalPoints = catalog.getPointsCost() * quantity;
        BigDecimal cashValue = catalog.getCashValue().multiply(BigDecimal.valueOf(quantity)).setScale(2, RoundingMode.HALF_UP);

        if (catalog.isRequiresStepUpVerification() || totalPoints >= STEP_UP_THRESHOLD_POINTS) {
            if (!request.isStepUpVerified()) {
                throw new IllegalStateException("Step-up verification is required for this redemption");
            }
        }

        if (rewardAccount.getAvailablePoints() < totalPoints) {
            throw new InsufficientBalanceException("Insufficient reward points");
        }

        RewardRedemption redemption = new RewardRedemption();
        redemption.setRedemptionNumber(generateRedemptionNumber());
        redemption.setRewardAccount(rewardAccount);
        redemption.setCatalogItem(catalog);
        redemption.setPointsSpent(totalPoints);
        redemption.setCashValue(cashValue);
        redemption.setStepUpVerified(request.isStepUpVerified());
        redemption.setNotes(request.getNotes());
        redemption.setRequestedAt(LocalDateTime.now());

        if (catalog.getRedemptionType() == RewardRedemptionType.CASHBACK || catalog.getRedemptionType() == RewardRedemptionType.STATEMENT_CREDIT) {
            Account targetAccount = null;
            if (request.getTargetAccountId() != null) {
                targetAccount = accountRepository.findById(request.getTargetAccountId())
                        .orElseThrow(() -> new ResourceNotFoundException("Target account not found with ID: " + request.getTargetAccountId()));

                if (targetAccount.getCustomer() == null || !targetAccount.getCustomer().getCustomerId().equals(request.getCustomerId())) {
                    throw new IllegalArgumentException("Target account does not belong to this customer");
                }

                if (targetAccount.getStatus() != AccountStatus.ACTIVE) {
                    throw new AccountNotActiveException("Target account is not active");
                }

                targetAccount.setBalance(targetAccount.getBalance().add(cashValue));
                accountRepository.save(targetAccount);
                redemption.setTargetAccount(targetAccount);
            }
        }

        rewardAccount.setAvailablePoints(rewardAccount.getAvailablePoints() - totalPoints);
        rewardAccount.setLastActivityAt(LocalDateTime.now());
        updateTier(rewardAccount);
        rewardAccountRepository.save(rewardAccount);

        debitOldestEarnedPoints(rewardAccount, totalPoints, catalog.getTitle());

        RewardTransaction redemptionTx = new RewardTransaction();
        redemptionTx.setRewardAccount(rewardAccount);
        redemptionTx.setTransactionType(RewardTransactionType.REDEEMED);
        redemptionTx.setSourceType(RewardSourceType.OTHER);
        redemptionTx.setPointsChange(-totalPoints);
        redemptionTx.setRemainingPoints(0L);
        redemptionTx.setPending(false);
        redemptionTx.setPostedAt(LocalDateTime.now());
        redemptionTx.setExpiryDate(LocalDateTime.now());
        redemptionTx.setDescription("Redeemed: " + catalog.getTitle());
        redemptionTx.setSourceReference(redemption.getRedemptionNumber());
        redemptionTx.setMetaReference(catalog.getCode());
        rewardTransactionRepository.save(redemptionTx);

        redemption.setStatus(RewardRedemptionStatus.COMPLETED);
        redemption.setCompletedAt(LocalDateTime.now());
        redemption.setFulfillmentReference(generateFulfillmentReference(catalog));
        redemption = rewardRedemptionRepository.save(redemption);

        return toRedemptionDto(redemption);
    }

    @Override
    @Transactional(readOnly = true)
    public List<RewardRedemptionResponseDTO> getRedemptions(Long customerId) {
        return rewardRedemptionRepository.findByRewardAccount_Customer_CustomerIdOrderByRequestedAtDesc(customerId)
                .stream()
                .map(this::toRedemptionDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void expirePointsJob() {
        List<RewardAccount> accounts = rewardAccountRepository.findAll();

        for (RewardAccount account : accounts) {
            List<RewardTransaction> expirable = rewardTransactionRepository
                    .findByRewardAccount_RewardAccountIdAndExpiryDateBeforeAndRemainingPointsGreaterThanOrderByPostedAtAsc(
                            account.getRewardAccountId(),
                            LocalDateTime.now(),
                            0L
                    );

            for (RewardTransaction earnedLot : expirable) {
                long expiring = earnedLot.getRemainingPoints();
                if (expiring <= 0) {
                    continue;
                }

                earnedLot.setRemainingPoints(0L);
                rewardTransactionRepository.save(earnedLot);

                RewardTransaction expireTx = new RewardTransaction();
                expireTx.setRewardAccount(account);
                expireTx.setTransactionType(RewardTransactionType.EXPIRED);
                expireTx.setSourceType(RewardSourceType.OTHER);
                expireTx.setPointsChange(-expiring);
                expireTx.setRemainingPoints(0L);
                expireTx.setPending(false);
                expireTx.setPostedAt(LocalDateTime.now());
                expireTx.setExpiryDate(LocalDateTime.now());
                expireTx.setDescription("Expired rewards points");
                expireTx.setSourceReference(earnedLot.getSourceReference());
                expireTx.setMetaReference(earnedLot.getMetaReference());
                rewardTransactionRepository.save(expireTx);

                account.setAvailablePoints(Math.max(0L, account.getAvailablePoints() - expiring));
                account.setLastActivityAt(LocalDateTime.now());
                updateTier(account);
                rewardAccountRepository.save(account);
            }
        }
    }

    private void debitOldestEarnedPoints(RewardAccount account, long pointsToSpend, String redemptionTitle) {
        long remainingToDebit = pointsToSpend;

        List<RewardTransaction> lots = rewardTransactionRepository
                .findByRewardAccount_RewardAccountIdAndTransactionTypeAndRemainingPointsGreaterThanOrderByPostedAtAsc(
                        account.getRewardAccountId(),
                        RewardTransactionType.EARNED,
                        0L
                );

        for (RewardTransaction lot : lots) {
            if (remainingToDebit <= 0) {
                break;
            }

            long available = lot.getRemainingPoints();
            long debit = Math.min(available, remainingToDebit);
            lot.setRemainingPoints(available - debit);
            rewardTransactionRepository.save(lot);
            remainingToDebit -= debit;
        }

        if (remainingToDebit > 0) {
            throw new IllegalStateException("Unable to debit reward ledger completely for " + redemptionTitle);
        }
    }

    private void updateTier(RewardAccount account) {
        long earned = account.getLifetimeEarnedPoints();

        if (earned >= 100_000) {
            account.setTier(RewardTier.BLACK);
        } else if (earned >= 50_000) {
            account.setTier(RewardTier.PLATINUM);
        } else if (earned >= 10_000) {
            account.setTier(RewardTier.GOLD);
        } else {
            account.setTier(RewardTier.SILVER);
        }
    }

    private RewardAccount getOrCreateRewardAccountEntity(Long customerId) {
        return rewardAccountRepository.findByCustomer_CustomerId(customerId)
                .orElseGet(() -> {
                    Customer customer = customerRepository.findById(customerId)
                            .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + customerId));
                    RewardAccount created = new RewardAccount();
                    created.setCustomer(customer);
                    created.setAvailablePoints(0L);
                    created.setPendingPoints(0L);
                    created.setLifetimeEarnedPoints(0L);
                    created.setTier(RewardTier.SILVER);
                    created.setActive(true);
                    created.setLastActivityAt(LocalDateTime.now());
                    return rewardAccountRepository.save(created);
                });
    }

    private RewardAccountResponseDTO toAccountDto(RewardAccount account) {
        return new RewardAccountResponseDTO(
                account.getRewardAccountId(),
                account.getCustomer().getCustomerId(),
                account.getAvailablePoints(),
                account.getPendingPoints(),
                account.getLifetimeEarnedPoints(),
                account.getTier(),
                account.isActive()
        );
    }

    private RewardTransactionResponseDTO toTransactionDto(RewardTransaction tx) {
        return new RewardTransactionResponseDTO(
                tx.getRewardTransactionId(),
                tx.getRewardAccount().getRewardAccountId(),
                tx.getTransactionType(),
                tx.getSourceType(),
                tx.getPointsChange(),
                tx.getRemainingPoints(),
                tx.isPending(),
                tx.getPostedAt(),
                tx.getExpiryDate(),
                tx.getDescription(),
                tx.getSourceReference(),
                tx.getMetaReference()
        );
    }

    private RewardRedemptionCatalogResponseDTO toCatalogDto(RewardRedemptionCatalog item) {
        return new RewardRedemptionCatalogResponseDTO(
                item.getCatalogId(),
                item.getCode(),
                item.getTitle(),
                item.getRedemptionType(),
                item.getPointsCost(),
                item.getCashValue(),
                item.isActive(),
                item.isRequiresStepUpVerification(),
                item.getPartnerName(),
                item.getDescription(),
                item.getTermsSummary(),
                item.getDisplayOrder()
        );
    }

    private RewardRuleResponseDTO toRuleDto(RewardRule rule) {
        return new RewardRuleResponseDTO(
                rule.getRewardRuleId(),
                rule.getCode(),
                rule.getCategoryOrTag(),
                rule.getSourceType(),
                rule.getMultiplier(),
                rule.isActive(),
                rule.getDescription()
        );
    }

    private RewardRedemptionResponseDTO toRedemptionDto(RewardRedemption redemption) {
        return new RewardRedemptionResponseDTO(
                redemption.getRedemptionId(),
                redemption.getRedemptionNumber(),
                redemption.getRewardAccount().getCustomer().getCustomerId(),
                redemption.getCatalogItem().getCatalogId(),
                redemption.getCatalogItem().getTitle(),
                redemption.getCatalogItem().getRedemptionType(),
                redemption.getPointsSpent(),
                redemption.getCashValue(),
                redemption.getStatus(),
                redemption.isStepUpVerified(),
                redemption.getTargetAccount() == null ? null : redemption.getTargetAccount().getAccountId(),
                redemption.getTargetAccount() == null ? null : redemption.getTargetAccount().getAccountNumber(),
                redemption.getRequestedAt(),
                redemption.getCompletedAt(),
                redemption.getNotes(),
                redemption.getFulfillmentReference()
        );
    }

    private String generateRedemptionNumber() {
        return "RED-" + UUID.randomUUID().toString().replace("-", "").substring(0, 10).toUpperCase();
    }

    private String generateFulfillmentReference(RewardRedemptionCatalog catalog) {
        return "FUL-" + catalog.getCode().toUpperCase() + "-" + UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
    }

    public BigDecimal convertPointsToCurrency(Long points) {
        return BigDecimal.valueOf(points)
                .multiply(new BigDecimal("0.01"))
                .setScale(2, RoundingMode.HALF_UP);
    }
}