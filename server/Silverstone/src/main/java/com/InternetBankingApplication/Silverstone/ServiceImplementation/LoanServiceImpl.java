package com.InternetBankingApplication.Silverstone.ServiceImplementation;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.InternetBankingApplication.Silverstone.DTOs.*;
import com.InternetBankingApplication.Silverstone.Entities.*;
import com.InternetBankingApplication.Silverstone.Enums.*;
import com.InternetBankingApplication.Silverstone.Exceptions.ResourceNotFoundException;
import com.InternetBankingApplication.Silverstone.Repositories.*;
import com.InternetBankingApplication.Silverstone.Services.LoanService;
import com.InternetBankingApplication.Silverstone.Util.CreditScoreUtil;
import com.InternetBankingApplication.Silverstone.Util.BankingUtil;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class LoanServiceImpl implements LoanService {

    private final CustomerRepository customerRepository;
    private final LoanApplicationRepository loanApplicationRepository;
    private final LoanRepaymentRepository loanRepaymentRepository;
    private final CreditProfileRepository creditProfileRepository;
    private final AccountRepository accountRepository;

    @Override
    public List<LoanCatalogItemDTO> getLoanCatalog() {
        return List.of(
                new LoanCatalogItemDTO(LoanType.PERSONAL, "Personal Loan", "Unsecured loan for personal needs", new BigDecimal("1000"), new BigDecimal("50000"), 6, 60, 14.5),
                new LoanCatalogItemDTO(LoanType.HOME, "Home Loan", "Loan for home purchase or refinance", new BigDecimal("50000"), new BigDecimal("1000000"), 60, 360, 8.5),
                new LoanCatalogItemDTO(LoanType.AUTO, "Auto Loan", "Loan for new or used vehicles", new BigDecimal("5000"), new BigDecimal("200000"), 12, 84, 9.25),
                new LoanCatalogItemDTO(LoanType.BUSINESS, "Business Loan", "Working capital or expansion loan", new BigDecimal("10000"), new BigDecimal("500000"), 12, 120, 11.5),
                new LoanCatalogItemDTO(LoanType.EDUCATION, "Education Loan", "Funding for studies and fees", new BigDecimal("5000"), new BigDecimal("150000"), 12, 120, 10.0),
                new LoanCatalogItemDTO(LoanType.MORTGAGE, "Mortgage Loan", "Home financing and housing equity", new BigDecimal("50000"), new BigDecimal("1000000"), 60, 360, 8.25),
                new LoanCatalogItemDTO(LoanType.COMMERCIAL_REAL_ESTATE, "Commercial Real Estate Loan", "Purchase or refinance commercial property", new BigDecimal("100000"), new BigDecimal("5000000"), 36, 240, 9.5),
                new LoanCatalogItemDTO(LoanType.SBA, "SBA Loan", "Small business administration style financing", new BigDecimal("5000"), new BigDecimal("500000"), 24, 120, 10.25),
                new LoanCatalogItemDTO(LoanType.LINE_OF_CREDIT, "Line of Credit", "Revolving credit for short-term needs", new BigDecimal("1000"), new BigDecimal("250000"), 6, 60, 12.0)
        );
    }

    @Override
    public CreditProfileDTO getCreditProfile(Long customerId) {
        CreditProfile profile = creditProfileRepository.findByCustomer_CustomerId(customerId)
                .orElseGet(() -> createDefaultCreditProfile(customerId));

        return toCreditProfileDto(profile);
    }

    @Override
    @Transactional
    public LoanApplicationResponseDTO applyForLoan(Long customerId, LoanApplicationRequestDTO request) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + customerId));

        CreditProfile profile = creditProfileRepository.findByCustomer_CustomerId(customerId)
                .orElseGet(() -> createDefaultCreditProfile(customerId));

        profile = evaluateCreditProfile(profile, customerId);
        creditProfileRepository.save(profile);

        LoanCatalogItemDTO product = getLoanCatalog().stream()
                .filter(item -> item.getLoanType() == request.getLoanType())
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Loan product not found"));

        if (request.getRequestedAmount().compareTo(product.getMinAmount()) < 0
                || request.getRequestedAmount().compareTo(product.getMaxAmount()) > 0) {
            throw new IllegalArgumentException("Requested amount is outside the allowed product range");
        }

        if (request.getTenureMonths() < product.getMinTenureMonths() || request.getTenureMonths() > product.getMaxTenureMonths()) {
            throw new IllegalArgumentException("Requested tenure is outside the allowed product range");
        }

        LoanApplication loan = new LoanApplication();
        loan.setCustomer(customer);
        loan.setLoanType(request.getLoanType());
        loan.setRequestedAmount(request.getRequestedAmount());
        loan.setTenureMonths(request.getTenureMonths());
        loan.setPurpose(request.getPurpose());
        loan.setStatus(LoanStatus.UNDER_REVIEW);
        loan.setInterestRate(product.getIndicativeRate());

        if (profile.getCreditScore() >= 700) {
            loan.setStatus(LoanStatus.APPROVED);
            loan.setApprovalDate(LocalDate.now());
            loan.setApprovedAmount(request.getRequestedAmount());
            loan.setDisbursementDate(LocalDate.now());
            loan.setDueDate(LocalDate.now().plusMonths(request.getTenureMonths()));
            loan.setEmiAmount(calculateEmi(request.getRequestedAmount(), product.getIndicativeRate(), request.getTenureMonths()));
            loan.setRemarks("Auto-approved based on current credit profile snapshot");
        } else if (profile.getCreditScore() >= 650) {
            loan.setRemarks("Sent to manual review due to borderline credit profile");
        } else {
            loan.setStatus(LoanStatus.REJECTED);
            loan.setRemarks("Loan rejected based on credit profile snapshot");
        }

        loan = loanApplicationRepository.save(loan);

        return toLoanDto(loan, profile);
    }

    @Override
    @Transactional
    public LoanRepaymentResponseDTO repayLoan(Long loanId, LoanRepaymentRequestDTO request) {
        LoanApplication loan = loanApplicationRepository.findById(loanId)
                .orElseThrow(() -> new ResourceNotFoundException("Loan not found with ID: " + loanId));

        if (loan.getStatus() != LoanStatus.ACTIVE && loan.getStatus() != LoanStatus.APPROVED) {
            throw new IllegalStateException("Loan is not active/eligible for repayment");
        }

        BigDecimal amount = request.getAmountPaid();
        BigDecimal interest = amount.multiply(BigDecimal.valueOf(0.15)).setScale(2, RoundingMode.HALF_UP);
        BigDecimal principal = amount.subtract(interest).max(BigDecimal.ZERO);

        LoanRepayment repayment = new LoanRepayment();
        repayment.setReferenceId(BankingUtil.generateReferenceId());
        repayment.setLoanApplication(loan);
        repayment.setAmountPaid(amount);
        repayment.setInterestComponent(interest);
        repayment.setPrincipalComponent(principal);
        repayment.setNote(request.getNote());
        repayment.setStatus(RepaymentStatus.PAID);
        repayment = loanRepaymentRepository.save(repayment);

        loan.setRemarks("Repayment received: " + amount);
        loan.setStatus(LoanStatus.ACTIVE);
        loanApplicationRepository.save(loan);

        return new LoanRepaymentResponseDTO(
                repayment.getReferenceId(),
                repayment.getAmountPaid(),
                repayment.getPrincipalComponent(),
                repayment.getInterestComponent(),
                repayment.getStatus(),
                repayment.getPaymentDate(),
                repayment.getNote()
        );
    }

    @Override
    public List<LoanApplicationResponseDTO> getLoansByCustomerId(Long customerId) {
        return loanApplicationRepository.findByCustomer_CustomerIdOrderByApplicationDateDesc(customerId)
                .stream()
                .map(loan -> toLoanDto(loan, ensureCreditProfile(customerId)))
                .collect(Collectors.toList());
    }

    @Override
    public LoanApplicationResponseDTO getLoanById(Long loanId) {
        LoanApplication loan = loanApplicationRepository.findById(loanId)
                .orElseThrow(() -> new ResourceNotFoundException("Loan not found with ID: " + loanId));
        return toLoanDto(loan, ensureCreditProfile(loan.getCustomer().getCustomerId()));
    }

    @Override
    public List<LoanRepaymentResponseDTO> getLoanSchedule(Long loanId) {
        return loanRepaymentRepository.findByLoanApplication_LoanIdOrderByPaymentDateDesc(loanId)
                .stream()
                .map(r -> new LoanRepaymentResponseDTO(
                        r.getReferenceId(),
                        r.getAmountPaid(),
                        r.getPrincipalComponent(),
                        r.getInterestComponent(),
                        r.getStatus(),
                        r.getPaymentDate(),
                        r.getNote()
                ))
                .collect(Collectors.toList());
    }

    private CreditProfile createDefaultCreditProfile(Long customerId) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + customerId));

        CreditProfile profile = new CreditProfile();
        profile.setCustomer(customer);
        profile.setCreditScore(700);
        profile.setCibilScore(700);
        profile.setUtilizationRatio(0.0);
        profile.setTotalAccounts(accountRepository.findByCustomer_CustomerId(customerId).size());
        profile.setActiveLoans((int) loanApplicationRepository.findByCustomer_CustomerIdOrderByApplicationDateDesc(customerId)
                .stream().filter(l -> l.getStatus() == LoanStatus.ACTIVE).count());
        profile.setMonthlyAverageBalance(0.0);
        profile.setLastEvaluatedAt(java.time.LocalDateTime.now());
        return creditProfileRepository.save(profile);
    }

    private CreditProfile ensureCreditProfile(Long customerId) {
        return creditProfileRepository.findByCustomer_CustomerId(customerId)
                .orElseGet(() -> createDefaultCreditProfile(customerId));
    }

    private CreditProfile evaluateCreditProfile(CreditProfile profile, Long customerId) {
        double avgBalance = accountRepository.findByCustomer_CustomerId(customerId)
                .stream()
                .map(a -> a.getBalance().doubleValue())
                .mapToDouble(Double::doubleValue)
                .average()
                .orElse(0.0);

        long activeLoans = loanApplicationRepository.findByCustomer_CustomerIdOrderByApplicationDateDesc(customerId)
                .stream().filter(l -> l.getStatus() == LoanStatus.ACTIVE).count();

        int score = 700;
        if (avgBalance > 10000) score += 30;
        if (avgBalance > 50000) score += 20;
        score -= (int) (activeLoans * 25);

        profile.setMonthlyAverageBalance(avgBalance);
        profile.setActiveLoans((int) activeLoans);
        profile.setTotalAccounts(accountRepository.findByCustomer_CustomerId(customerId).size());
        profile.setCreditScore(CreditScoreUtil.normalizeScore(score));
        profile.setCibilScore(CreditScoreUtil.normalizeScore(score));
        profile.setLastEvaluatedAt(java.time.LocalDateTime.now());
        return profile;
    }

    private BigDecimal calculateEmi(BigDecimal principal, Double annualRate, Integer tenureMonths) {
        double monthlyRate = annualRate / 12.0 / 100.0;
        double p = principal.doubleValue();
        int n = tenureMonths;
        double emi = (p * monthlyRate * Math.pow(1 + monthlyRate, n)) / (Math.pow(1 + monthlyRate, n) - 1);
        return BigDecimal.valueOf(emi).setScale(2, RoundingMode.HALF_UP);
    }

    private LoanApplicationResponseDTO toLoanDto(LoanApplication loan, CreditProfile profile) {
        return new LoanApplicationResponseDTO(
                loan.getLoanId(),
                loan.getCustomer().getCustomerId(),
                loan.getLoanType(),
                loan.getRequestedAmount(),
                loan.getApprovedAmount(),
                loan.getInterestRate(),
                loan.getTenureMonths(),
                loan.getEmiAmount(),
                loan.getStatus(),
                loan.getApplicationDate(),
                loan.getApprovalDate(),
                loan.getDisbursementDate(),
                loan.getDueDate(),
                loan.getPurpose(),
                loan.getRemarks(),
                profile.getCreditScore(),
                profile.getCibilScore()
        );
    }

    private CreditProfileDTO toCreditProfileDto(CreditProfile profile) {
        return new CreditProfileDTO(
                profile.getCustomer().getCustomerId(),
                profile.getCreditScore(),
                profile.getCibilScore(),
                profile.getUtilizationRatio(),
                profile.getTotalAccounts(),
                profile.getActiveLoans(),
                profile.getOnTimePayments(),
                profile.getLatePayments(),
                profile.getMonthlyAverageBalance(),
                profile.getLastEvaluatedAt()
        );
    }
}