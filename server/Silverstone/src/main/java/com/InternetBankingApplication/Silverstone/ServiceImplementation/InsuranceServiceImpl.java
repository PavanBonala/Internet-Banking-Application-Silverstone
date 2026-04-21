package com.InternetBankingApplication.Silverstone.ServiceImplementation;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.InternetBankingApplication.Silverstone.DTOs.InsuranceClaimRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.InsuranceClaimResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.InsurancePolicyRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.InsurancePolicyResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.InsuranceProductResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.InsuranceRiskAssessmentDTO;
import com.InternetBankingApplication.Silverstone.Entities.Account;
import com.InternetBankingApplication.Silverstone.Entities.Customer;
import com.InternetBankingApplication.Silverstone.Entities.InsuranceClaim;
import com.InternetBankingApplication.Silverstone.Entities.InsurancePolicy;
import com.InternetBankingApplication.Silverstone.Entities.InsuranceProduct;
import com.InternetBankingApplication.Silverstone.Enums.AccountStatus;
import com.InternetBankingApplication.Silverstone.Enums.InsuranceClaimStatus;
import com.InternetBankingApplication.Silverstone.Enums.InsurancePolicyStatus;
import com.InternetBankingApplication.Silverstone.Enums.InsuranceRiskBand;
import com.InternetBankingApplication.Silverstone.Enums.InsuranceType;
import com.InternetBankingApplication.Silverstone.Exceptions.AccountNotActiveException;
import com.InternetBankingApplication.Silverstone.Exceptions.InsufficientBalanceException;
import com.InternetBankingApplication.Silverstone.Exceptions.ResourceNotFoundException;
import com.InternetBankingApplication.Silverstone.Repositories.AccountRepository;
import com.InternetBankingApplication.Silverstone.Repositories.CustomerRepository;
import com.InternetBankingApplication.Silverstone.Repositories.InsuranceClaimRepository;
import com.InternetBankingApplication.Silverstone.Repositories.InsurancePolicyRepository;
import com.InternetBankingApplication.Silverstone.Repositories.InsuranceProductRepository;
import com.InternetBankingApplication.Silverstone.Services.InsuranceService;
import com.InternetBankingApplication.Silverstone.Util.BankingUtil;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class InsuranceServiceImpl implements InsuranceService {

    private final InsuranceProductRepository insuranceProductRepository;
    private final InsurancePolicyRepository insurancePolicyRepository;
    private final InsuranceClaimRepository insuranceClaimRepository;
    private final CustomerRepository customerRepository;
    private final AccountRepository accountRepository;

    @Override
    public List<InsuranceProductResponseDTO> getInsuranceProducts() {
        return insuranceProductRepository.findByActiveTrueOrderByProductNameAsc()
                .stream()
                .map(this::toProductDto)
                .collect(Collectors.toList());
    }

    @Override
    public InsuranceProductResponseDTO getInsuranceProductByCode(String code) {
        InsuranceProduct product = insuranceProductRepository.findByCodeAndActiveTrue(code)
                .orElseThrow(() -> new ResourceNotFoundException("Insurance product not found: " + code));
        return toProductDto(product);
    }

    @Override
    @Transactional
    public InsurancePolicyResponseDTO purchaseInsurance(Long customerId, InsurancePolicyRequestDTO request) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + customerId));

        InsuranceProduct product = insuranceProductRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Insurance product not found with ID: " + request.getProductId()));

        Account linkedAccount = accountRepository.findById(request.getLinkedAccountId())
                .orElseThrow(() -> new ResourceNotFoundException("Linked account not found with ID: " + request.getLinkedAccountId()));

        if (linkedAccount.getCustomer() == null || !linkedAccount.getCustomer().getCustomerId().equals(customerId)) {
            throw new IllegalArgumentException("Linked account does not belong to this customer");
        }

        if (linkedAccount.getStatus() != AccountStatus.ACTIVE) {
            throw new AccountNotActiveException("Linked account is not active");
        }

        if (customer.getAge() != null) {
            if (customer.getAge() < product.getMinAge() || customer.getAge() > product.getMaxAge()) {
                throw new IllegalArgumentException("Customer age is outside product eligibility");
            }
        }

        BigDecimal coverageAmount = request.getCoverageAmount().setScale(2, RoundingMode.HALF_UP);

        if (coverageAmount.compareTo(product.getMinCoverageAmount()) < 0 || coverageAmount.compareTo(product.getMaxCoverageAmount()) > 0) {
            throw new IllegalArgumentException("Coverage amount is outside product limits");
        }

        LocalDate startDate = request.getStartDate() != null ? request.getStartDate() : LocalDate.now();
        int riskScore = calculateRiskScore(customer, product, coverageAmount, request.isSmoker());
        InsuranceRiskBand riskBand = getRiskBand(riskScore);

        BigDecimal premium = calculatePremium(coverageAmount, product.getBasePremiumRate(), request.getTermMonths());

        InsurancePolicy policy = new InsurancePolicy();
        policy.setPolicyNumber(generatePolicyNumber());
        policy.setCustomer(customer);
        policy.setProduct(product);
        policy.setLinkedAccount(linkedAccount);
        policy.setCoverageAmount(coverageAmount);
        policy.setPremiumAmount(premium);
        policy.setTermMonths(request.getTermMonths());
        policy.setStartDate(startDate);
        policy.setEndDate(startDate.plusMonths(request.getTermMonths()));
        policy.setRiskScore(riskScore);
        policy.setRiskBand(riskBand);
        policy.setSmoker(request.isSmoker());
        policy.setNotes(request.getNotes());
        policy.setRemainingCoverage(coverageAmount);

        InsuranceRiskAssessmentDTO assessment = assessRisk(product, riskScore);

        if ("REJECT".equals(assessment.getDecision())) {
            policy.setStatus(InsurancePolicyStatus.REJECTED);
            policy.setPremiumCollected(false);
            policy = insurancePolicyRepository.save(policy);
            return toPolicyDto(policy);
        }

        if ("REVIEW".equals(assessment.getDecision())) {
            policy.setStatus(InsurancePolicyStatus.PENDING_REVIEW);
            policy.setPremiumCollected(false);
            policy = insurancePolicyRepository.save(policy);
            return toPolicyDto(policy);
        }

        if (linkedAccount.getBalance().compareTo(premium) < 0) {
            throw new InsufficientBalanceException("Insufficient balance to collect premium");
        }

        linkedAccount.setBalance(linkedAccount.getBalance().subtract(premium));
        accountRepository.save(linkedAccount);

        policy.setStatus(InsurancePolicyStatus.ACTIVE);
        policy.setPremiumCollected(true);
        policy = insurancePolicyRepository.save(policy);

        return toPolicyDto(policy);
    }

    @Override
    public List<InsurancePolicyResponseDTO> getPoliciesByCustomerId(Long customerId) {
        return insurancePolicyRepository.findByCustomer_CustomerIdOrderByCreatedAtDesc(customerId)
                .stream()
                .map(this::toPolicyDto)
                .collect(Collectors.toList());
    }

    @Override
    public InsurancePolicyResponseDTO getPolicyById(Long policyId) {
        InsurancePolicy policy = insurancePolicyRepository.findById(policyId)
                .orElseThrow(() -> new ResourceNotFoundException("Insurance policy not found with ID: " + policyId));
        return toPolicyDto(policy);
    }

    @Override
    @Transactional
    public InsuranceClaimResponseDTO fileClaim(Long policyId, InsuranceClaimRequestDTO request) {
        InsurancePolicy policy = insurancePolicyRepository.findById(policyId)
                .orElseThrow(() -> new ResourceNotFoundException("Insurance policy not found with ID: " + policyId));

        if (policy.getStatus() != InsurancePolicyStatus.ACTIVE) {
            throw new IllegalStateException("Claims can only be filed against ACTIVE policies");
        }

        BigDecimal remainingCoverage = policy.getRemainingCoverage() == null
                ? policy.getCoverageAmount()
                : policy.getRemainingCoverage();

        if (request.getClaimAmount().compareTo(remainingCoverage) > 0) {
            throw new IllegalArgumentException("Claim amount exceeds remaining coverage");
        }

        InsuranceClaim claim = new InsuranceClaim();
        claim.setClaimNumber(generateClaimNumber());
        claim.setPolicy(policy);
        claim.setClaimAmount(request.getClaimAmount().setScale(2, RoundingMode.HALF_UP));
        claim.setClaimReason(request.getClaimReason());
        claim.setEvidenceReference(request.getEvidenceReference());
        claim.setSubmittedAt(LocalDateTime.now());

        boolean autoApprove = request.getClaimAmount().compareTo(policy.getCoverageAmount().multiply(BigDecimal.valueOf(0.25))) <= 0
                && policy.getRiskScore() <= 55;

        if (autoApprove) {
            claim.setStatus(InsuranceClaimStatus.APPROVED);
            claim.setReviewedAt(LocalDateTime.now());
            claim.setRemarks("Auto-approved based on claim amount and risk profile");

            Account linkedAccount = policy.getLinkedAccount();
            linkedAccount.setBalance(linkedAccount.getBalance().add(request.getClaimAmount()));
            accountRepository.save(linkedAccount);

            claim.setStatus(InsuranceClaimStatus.PAID);
            claim.setPaidAt(LocalDateTime.now());
            claim.setPayoutAmount(request.getClaimAmount().setScale(2, RoundingMode.HALF_UP));

            policy.setTotalClaimed(policy.getTotalClaimed().add(request.getClaimAmount()).setScale(2, RoundingMode.HALF_UP));
            policy.setRemainingCoverage(policy.getCoverageAmount().subtract(policy.getTotalClaimed()).max(BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP));
            if (policy.getRemainingCoverage().compareTo(BigDecimal.ZERO) <= 0) {
                policy.setStatus(InsurancePolicyStatus.CLOSED);
            }
        } else {
            claim.setStatus(InsuranceClaimStatus.UNDER_REVIEW);
            claim.setRemarks("Sent for manual review");
        }

        claim = insuranceClaimRepository.save(claim);
        insurancePolicyRepository.save(policy);

        return toClaimDto(claim);
    }

    private InsuranceProductResponseDTO toProductDto(InsuranceProduct product) {
        return new InsuranceProductResponseDTO(
                product.getProductId(),
                product.getCode(),
                product.getProductName(),
                product.getInsuranceType(),
                product.getShortDescription(),
                product.getBenefitsSummary(),
                product.getMinAge(),
                product.getMaxAge(),
                product.getMinCoverageAmount(),
                product.getMaxCoverageAmount(),
                product.getBasePremiumRate(),
                product.getBaseRiskScore(),
                product.isRequiresLinkedAccount(),
                product.isRequiresRiskReview()
        );
    }

    private InsurancePolicyResponseDTO toPolicyDto(InsurancePolicy policy) {
        List<InsuranceClaimResponseDTO> claims = insuranceClaimRepository
                .findByPolicy_PolicyIdOrderBySubmittedAtDesc(policy.getPolicyId())
                .stream()
                .map(this::toClaimDto)
                .collect(Collectors.toList());

        return new InsurancePolicyResponseDTO(
                policy.getPolicyId(),
                policy.getPolicyNumber(),
                policy.getCustomer().getCustomerId(),
                policy.getProduct().getProductId(),
                policy.getProduct().getProductName(),
                policy.getProduct().getInsuranceType(),
                policy.getLinkedAccount().getAccountId(),
                policy.getLinkedAccount().getAccountNumber(),
                policy.getCoverageAmount(),
                policy.getPremiumAmount(),
                policy.getTermMonths(),
                policy.getStartDate(),
                policy.getEndDate(),
                policy.getStatus(),
                policy.getRiskScore(),
                policy.getRiskBand(),
                policy.isSmoker(),
                policy.isPremiumCollected(),
                policy.getTotalClaimed(),
                policy.getRemainingCoverage(),
                policy.getNotes(),
                policy.getCreatedAt(),
                claims
        );
    }

    private InsuranceClaimResponseDTO toClaimDto(InsuranceClaim claim) {
        return new InsuranceClaimResponseDTO(
                claim.getClaimId(),
                claim.getPolicy().getPolicyId(),
                claim.getClaimNumber(),
                claim.getClaimAmount(),
                claim.getClaimReason(),
                claim.getEvidenceReference(),
                claim.getStatus(),
                claim.getPayoutAmount(),
                claim.getRemarks(),
                claim.getSubmittedAt(),
                claim.getReviewedAt(),
                claim.getPaidAt()
        );
    }

    private String generatePolicyNumber() {
        return "POL-" + BankingUtil.generateReferenceId().replace("REF-", "");
    }

    private String generateClaimNumber() {
        return "CLM-" + BankingUtil.generateReferenceId().replace("REF-", "");
    }

    private BigDecimal calculatePremium(BigDecimal coverageAmount, BigDecimal premiumRate, Integer termMonths) {
        BigDecimal annualPremium = coverageAmount.multiply(premiumRate).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        return annualPremium
                .multiply(BigDecimal.valueOf(termMonths))
                .divide(BigDecimal.valueOf(12), 2, RoundingMode.HALF_UP);
    }

    private int calculateRiskScore(Customer customer, InsuranceProduct product, BigDecimal coverageAmount, boolean smoker) {
        int score = product.getBaseRiskScore();

        Integer age = customer.getAge() == null ? 35 : customer.getAge();

        switch (product.getInsuranceType()) {
            case LIFE, HEALTH, MORTGAGE_PROTECTION -> {
                if (age < 25) score += 5;
                else if (age <= 40) score += 10;
                else if (age <= 55) score += 20;
                else if (age <= 65) score += 30;
                else score += 40;
            }
            case AUTO, PROPERTY -> {
                if (age > 60) score += 10;
                else if (age > 45) score += 5;
            }
            case TRAVEL, PURCHASE_PROTECTION -> {
                if (age > 65) score += 10;
            }
        }

        if (smoker && (product.getInsuranceType() == InsuranceType.LIFE || product.getInsuranceType() == InsuranceType.HEALTH)) {
            score += 15;
        }

        BigDecimal coverageBucket = coverageAmount.divide(BigDecimal.valueOf(100000), 0, RoundingMode.UP);
        score += Math.min(20, coverageBucket.intValue() * 2);

        return Math.min(100, score);
    }

    private InsuranceRiskAssessmentDTO assessRisk(InsuranceProduct product, int riskScore) {
        if (riskScore >= 80 || product.isRequiresRiskReview() && riskScore >= 70) {
            return new InsuranceRiskAssessmentDTO(riskScore, getRiskBand(riskScore), "REJECT", "Risk score too high");
        }

        if (riskScore >= 65 || product.isRequiresRiskReview()) {
            return new InsuranceRiskAssessmentDTO(riskScore, getRiskBand(riskScore), "REVIEW", "Sent for manual underwriting");
        }

        return new InsuranceRiskAssessmentDTO(riskScore, getRiskBand(riskScore), "APPROVE", "Eligible for instant issuance");
    }

    private InsuranceRiskBand getRiskBand(int riskScore) {
        if (riskScore <= 20) return InsuranceRiskBand.LOW;
        if (riskScore <= 40) return InsuranceRiskBand.MODERATE;
        if (riskScore <= 60) return InsuranceRiskBand.ELEVATED;
        if (riskScore <= 80) return InsuranceRiskBand.HIGH;
        return InsuranceRiskBand.VERY_HIGH;
    }
}