package com.InternetBankingApplication.Silverstone.Entities;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import com.InternetBankingApplication.Silverstone.Enums.InsurancePolicyStatus;
import com.InternetBankingApplication.Silverstone.Enums.InsuranceRiskBand;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "insurance_policies")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class InsurancePolicy extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long policyId;

    @Column(nullable = false, unique = true)
    private String policyNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private InsuranceProduct product;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "linked_account_id", nullable = false)
    private Account linkedAccount;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal coverageAmount;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal premiumAmount;

    @Column(nullable = false)
    private Integer termMonths;

    @Column(nullable = false)
    private LocalDate startDate;

    @Column(nullable = false)
    private LocalDate endDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private InsurancePolicyStatus status = InsurancePolicyStatus.PENDING_REVIEW;

    @Column(nullable = false)
    private Integer riskScore = 0;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private InsuranceRiskBand riskBand = InsuranceRiskBand.MODERATE;

    @Column(nullable = false)
    private boolean smoker = false;

    @Column(nullable = false)
    private boolean premiumCollected = false;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal totalClaimed = BigDecimal.ZERO;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal remainingCoverage = BigDecimal.ZERO;

    @Column(length = 2000)
    private String notes;

    @OneToMany(mappedBy = "policy", fetch = FetchType.LAZY)
    private List<InsuranceClaim> claims = new ArrayList<>();
}