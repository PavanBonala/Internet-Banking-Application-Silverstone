package com.InternetBankingApplication.Silverstone.ServiceImplementation;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.InternetBankingApplication.Silverstone.DTOs.CardApplicationRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.CardApplicationResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.CardProductResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.IssuedCardResponseDTO;
import com.InternetBankingApplication.Silverstone.Entities.Account;
import com.InternetBankingApplication.Silverstone.Entities.CardApplication;
import com.InternetBankingApplication.Silverstone.Entities.CardProduct;
import com.InternetBankingApplication.Silverstone.Entities.CreditProfile;
import com.InternetBankingApplication.Silverstone.Entities.Customer;
import com.InternetBankingApplication.Silverstone.Entities.IssuedCard;
import com.InternetBankingApplication.Silverstone.Enums.AccountStatus;
import com.InternetBankingApplication.Silverstone.Enums.CardApplicationStatus;
import com.InternetBankingApplication.Silverstone.Enums.CardFamily;
import com.InternetBankingApplication.Silverstone.Enums.IssuedCardStatus;
import com.InternetBankingApplication.Silverstone.Enums.CardNetworkBrand;
import com.InternetBankingApplication.Silverstone.Exceptions.AccountNotActiveException;
import com.InternetBankingApplication.Silverstone.Exceptions.InsufficientBalanceException;
import com.InternetBankingApplication.Silverstone.Exceptions.ResourceNotFoundException;
import com.InternetBankingApplication.Silverstone.Repositories.AccountRepository;
import com.InternetBankingApplication.Silverstone.Repositories.CardApplicationRepository;
import com.InternetBankingApplication.Silverstone.Repositories.CardProductRepository;
import com.InternetBankingApplication.Silverstone.Repositories.CreditProfileRepository;
import com.InternetBankingApplication.Silverstone.Repositories.CustomerRepository;
import com.InternetBankingApplication.Silverstone.Repositories.IssuedCardRepository;
import com.InternetBankingApplication.Silverstone.Services.CardService;
import com.InternetBankingApplication.Silverstone.Util.CardNumberUtil;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CardServiceImpl implements CardService {

    private final CardProductRepository cardProductRepository;
    private final CardApplicationRepository cardApplicationRepository;
    private final IssuedCardRepository issuedCardRepository;
    private final CustomerRepository customerRepository;
    private final AccountRepository accountRepository;
    private final CreditProfileRepository creditProfileRepository;

    @Override
    public List<CardProductResponseDTO> getCardProducts() {
        return cardProductRepository.findByActiveTrueOrderByProductNameAsc()
                .stream()
                .map(this::toProductDto)
                .collect(Collectors.toList());
    }

    @Override
    public CardProductResponseDTO getCardProductBySlug(String slug) {
        CardProduct product = cardProductRepository.findBySlugAndActiveTrue(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Card product not found: " + slug));
        return toProductDto(product);
    }

    @Override
    @Transactional
    public CardApplicationResponseDTO applyForCard(Long customerId, CardApplicationRequestDTO request) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + customerId));

        CardProduct product = cardProductRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Card product not found with ID: " + request.getProductId()));

        CardApplication application = new CardApplication();
        application.setCustomer(customer);
        application.setProduct(product);
        application.setEmbossName(request.getEmbossName().trim().toUpperCase());
        application.setRequestedLimit(defaultBigDecimal(request.getRequestedLimit()));
        application.setInitialLoadAmount(defaultBigDecimal(request.getInitialLoadAmount()));
        application.setCardFamily(product.getCardFamily());
        application.setNetworkBrand(product.getNetworkBrand());

        Account linkedAccount = null;
        if (product.isLinkedAccountRequired() || product.getCardFamily() == CardFamily.DEBIT || product.getCardFamily() == CardFamily.FOREX) {
            if (request.getLinkedAccountId() == null) {
                throw new IllegalArgumentException("Linked account is required for this card");
            }
            linkedAccount = accountRepository.findById(request.getLinkedAccountId())
                    .orElseThrow(() -> new ResourceNotFoundException("Linked account not found with ID: " + request.getLinkedAccountId()));

            if (linkedAccount.getCustomer() == null || !linkedAccount.getCustomer().getCustomerId().equals(customerId)) {
                throw new IllegalArgumentException("Linked account does not belong to this customer");
            }

            if (linkedAccount.getStatus() != AccountStatus.ACTIVE) {
                throw new AccountNotActiveException("Linked account is not active");
            }
        }

        application.setLinkedAccount(linkedAccount);

        if (product.isCreditCheckRequired() || product.getCardFamily() == CardFamily.CREDIT || product.getCardFamily() == CardFamily.EMI) {
            int creditScore = creditProfileRepository.findByCustomer_CustomerId(customerId)
                    .map(CreditProfile::getCreditScore)
                    .orElse(700);

            if (creditScore < product.getMinCreditScore()) {
                application.setStatus(CardApplicationStatus.REJECTED);
                application.setDecisionReason("Rejected: credit score below product threshold");
                application.setReviewedAt(java.time.LocalDateTime.now());
                application = cardApplicationRepository.save(application);
                return toApplicationDto(application, null);
            }

            application.setStatus(CardApplicationStatus.APPROVED);
            application.setDecisionReason("Approved based on credit profile");
            application.setApprovedLimit(resolveApprovedLimit(product, request, creditScore));
            application.setReviewedAt(java.time.LocalDateTime.now());
        } else {
            application.setStatus(CardApplicationStatus.APPROVED);
            application.setDecisionReason("Approved instantly for debit/prepaid/forex");
            application.setApprovedLimit(resolveApprovedLimit(product, request, 0));
            application.setReviewedAt(java.time.LocalDateTime.now());
        }

        application = cardApplicationRepository.save(application);

        IssuedCard issuedCard = buildIssuedCard(customer, product, application, linkedAccount, request);
        issuedCard = issuedCardRepository.save(issuedCard);

        application.setIssuedCard(issuedCard);
        application.setStatus(CardApplicationStatus.ISSUED);
        application = cardApplicationRepository.save(application);

        return toApplicationDto(application, issuedCard);
    }

    @Override
    public List<IssuedCardResponseDTO> getIssuedCardsByCustomerId(Long customerId) {
        return issuedCardRepository.findByCustomer_CustomerIdOrderByIssuedAtDesc(customerId)
                .stream()
                .map(this::toIssuedCardDto)
                .collect(Collectors.toList());
    }

    @Override
    public IssuedCardResponseDTO getIssuedCardById(Long cardId) {
        IssuedCard card = issuedCardRepository.findById(cardId)
                .orElseThrow(() -> new ResourceNotFoundException("Issued card not found with ID: " + cardId));
        return toIssuedCardDto(card);
    }

    @Override
    @Transactional
    public IssuedCardResponseDTO activateCard(Long cardId) {
        IssuedCard card = issuedCardRepository.findById(cardId)
                .orElseThrow(() -> new ResourceNotFoundException("Issued card not found with ID: " + cardId));

        if (card.getStatus() == IssuedCardStatus.BLOCKED) {
            throw new IllegalStateException("Blocked cards cannot be activated without admin review");
        }

        card.setStatus(IssuedCardStatus.ACTIVE);
        card.setActivatedAt(LocalDate.now());
        card = issuedCardRepository.save(card);
        return toIssuedCardDto(card);
    }

    @Override
    @Transactional
    public IssuedCardResponseDTO blockCard(Long cardId) {
        IssuedCard card = issuedCardRepository.findById(cardId)
                .orElseThrow(() -> new ResourceNotFoundException("Issued card not found with ID: " + cardId));

        card.setStatus(IssuedCardStatus.BLOCKED);
        card.setLocked(true);
        card.setBlockedAt(LocalDate.now());
        card = issuedCardRepository.save(card);
        return toIssuedCardDto(card);
    }

    @Override
    public List<CardApplicationResponseDTO> getCardApplicationsByCustomerId(Long customerId) {
        return cardApplicationRepository.findByCustomer_CustomerIdOrderByAppliedAtDesc(customerId)
                .stream()
                .map(app -> toApplicationDto(app, app.getIssuedCard()))
                .collect(Collectors.toList());
    }

    private IssuedCard buildIssuedCard(Customer customer, CardProduct product, CardApplication application, Account linkedAccount, CardApplicationRequestDTO request) {
        String rawNumber = CardNumberUtil.generateCardNumber(product.getNetworkBrand());
        BigDecimal creditLimit = application.getApprovedLimit();

        if (product.getCardFamily() == CardFamily.DEBIT) {
            creditLimit = BigDecimal.ZERO;
        }

        if (product.getCardFamily() == CardFamily.PREPAID || product.getCardFamily() == CardFamily.FOREX) {
            BigDecimal load = defaultBigDecimal(request.getInitialLoadAmount());
            if (load.compareTo(BigDecimal.ZERO) > 0 && linkedAccount != null) {
                if (linkedAccount.getBalance().compareTo(load) < 0) {
                    throw new InsufficientBalanceException("Insufficient balance for card load");
                }
                linkedAccount.setBalance(linkedAccount.getBalance().subtract(load));
                accountRepository.save(linkedAccount);
            }
            creditLimit = load;
        }

        IssuedCard card = new IssuedCard();
        card.setCustomer(customer);
        card.setProduct(product);
        card.setApplication(application);
        card.setLinkedAccount(linkedAccount);
        card.setEmbossName(application.getEmbossName());
        card.setCardFamily(product.getCardFamily());
        card.setCategory(product.getCategory());
        card.setNetworkBrand(product.getNetworkBrand());
        card.setCardToken(CardNumberUtil.generateCardToken());
        card.setCardNumberMasked(CardNumberUtil.maskCardNumber(rawNumber));
        card.setLast4Digits(CardNumberUtil.last4(rawNumber));
        card.setStatus(IssuedCardStatus.INACTIVE);
        card.setVirtualCard(request.getVirtualCard() == null ? product.isVirtualCardEnabled() : request.getVirtualCard());
        card.setCreditLimit(creditLimit.setScale(2, RoundingMode.HALF_UP));
        card.setOutstandingBalance(BigDecimal.ZERO);
        card.setAvailableLimit(creditLimit.setScale(2, RoundingMode.HALF_UP));
        card.setExpiryMonth(java.time.LocalDate.now().getMonthValue());
        card.setExpiryYear(java.time.LocalDate.now().plusYears(product.getCardFamily() == CardFamily.CREDIT || product.getCardFamily() == CardFamily.EMI ? 4 : 3).getYear());
        return card;
    }

    private BigDecimal resolveApprovedLimit(CardProduct product, CardApplicationRequestDTO request, int creditScore) {
        if (request.getRequestedLimit() != null && request.getRequestedLimit().compareTo(BigDecimal.ZERO) > 0) {
            BigDecimal requested = request.getRequestedLimit();
            if (product.getMaxCreditLimit().compareTo(BigDecimal.ZERO) > 0 && requested.compareTo(product.getMaxCreditLimit()) > 0) {
                return product.getMaxCreditLimit();
            }
            return requested;
        }

        if (product.getDefaultCreditLimit().compareTo(BigDecimal.ZERO) > 0) {
            if (creditScore > 0) {
                BigDecimal bonus = BigDecimal.valueOf(Math.max(0, creditScore - product.getMinCreditScore())).multiply(BigDecimal.valueOf(50));
                BigDecimal candidate = product.getDefaultCreditLimit().add(bonus);
                if (product.getMaxCreditLimit().compareTo(BigDecimal.ZERO) > 0 && candidate.compareTo(product.getMaxCreditLimit()) > 0) {
                    return product.getMaxCreditLimit();
                }
                return candidate;
            }
            return product.getDefaultCreditLimit();
        }

        return BigDecimal.ZERO;
    }

    private CardProductResponseDTO toProductDto(CardProduct product) {
        return new CardProductResponseDTO(
                product.getProductId(),
                product.getSlug(),
                product.getProductName(),
                product.getShortDescription(),
                product.getCardFamily(),
                product.getCategory(),
                product.getNetworkBrand(),
                product.isCreditCheckRequired(),
                product.isLinkedAccountRequired(),
                product.isVirtualCardEnabled(),
                product.isEmiEnabled(),
                product.isForexEnabled(),
                product.getAnnualFee(),
                product.getJoiningFee(),
                product.getDefaultCreditLimit(),
                product.getMaxCreditLimit(),
                product.getMinCreditScore(),
                product.getBenefitsSummary()
        );
    }

    private IssuedCardResponseDTO toIssuedCardDto(IssuedCard card) {
        return new IssuedCardResponseDTO(
                card.getCardId(),
                card.getCustomer().getCustomerId(),
                card.getProduct().getProductId(),
                card.getApplication().getApplicationId(),
                card.getProduct().getProductName(),
                card.getProduct().getSlug(),
                card.getCardToken(),
                card.getCardNumberMasked(),
                card.getLast4Digits(),
                card.getEmbossName(),
                card.getCardFamily(),
                card.getCategory(),
                card.getNetworkBrand(),
                card.getStatus(),
                card.getExpiryMonth(),
                card.getExpiryYear(),
                card.getCreditLimit(),
                card.getOutstandingBalance(),
                card.getAvailableLimit(),
                card.isVirtualCard(),
                card.isLocked(),
                card.getActivatedAt(),
                card.getBlockedAt(),
                card.getReplacedAt()
        );
    }

    private CardApplicationResponseDTO toApplicationDto(CardApplication application, IssuedCard issuedCard) {
        return new CardApplicationResponseDTO(
                application.getApplicationId(),
                application.getCustomer().getCustomerId(),
                application.getProduct().getProductId(),
                application.getProduct().getProductName(),
                application.getCardFamily(),
                application.getNetworkBrand(),
                application.getEmbossName(),
                application.getRequestedLimit(),
                application.getInitialLoadAmount(),
                application.getStatus(),
                application.getDecisionReason(),
                application.getApprovedLimit(),
                application.getAppliedAt(),
                application.getReviewedAt(),
                issuedCard == null ? null : toIssuedCardDto(issuedCard)
        );
    }

    private BigDecimal defaultBigDecimal(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }
}