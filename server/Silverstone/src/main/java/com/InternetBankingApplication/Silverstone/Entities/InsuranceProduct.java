package com.InternetBankingApplication.Silverstone.Entities;

import java.math.BigDecimal;

import com.InternetBankingApplication.Silverstone.Enums.InsuranceType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "insurance_products")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class InsuranceProduct extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long productId;

    @Column(nullable = false, unique = true)
    private String code;

    @Column(nullable = false)
    private String productName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private InsuranceType insuranceType;

    @Column(nullable = false, length = 2000)
    private String shortDescription;

    @Column(nullable = false, length = 2000)
    private String benefitsSummary;

    @Column(nullable = false)
    private Integer minAge = 18;

    @Column(nullable = false)
    private Integer maxAge = 65;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal minCoverageAmount = BigDecimal.ZERO;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal maxCoverageAmount = BigDecimal.ZERO;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal basePremiumRate = BigDecimal.ZERO;

    @Column(nullable = false)
    private Integer baseRiskScore = 25;

    @Column(nullable = false)
    private boolean requiresLinkedAccount = true;

    @Column(nullable = false)
    private boolean requiresRiskReview = false;

    @Column(nullable = false)
    private boolean active = true;
}