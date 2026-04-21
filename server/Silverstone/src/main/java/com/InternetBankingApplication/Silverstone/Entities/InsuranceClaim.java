package com.InternetBankingApplication.Silverstone.Entities;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.InternetBankingApplication.Silverstone.Enums.InsuranceClaimStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "insurance_claims")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class InsuranceClaim extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long claimId;

    @Column(nullable = false, unique = true)
    private String claimNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "policy_id", nullable = false)
    private InsurancePolicy policy;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal claimAmount;

    @Column(nullable = false, length = 2000)
    private String claimReason;

    @Column(length = 2000)
    private String evidenceReference;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private InsuranceClaimStatus status = InsuranceClaimStatus.SUBMITTED;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal payoutAmount = BigDecimal.ZERO;

    @Column(length = 2000)
    private String remarks;

    @Column(nullable = false)
    private LocalDateTime submittedAt = LocalDateTime.now();

    private LocalDateTime reviewedAt;

    private LocalDateTime paidAt;
}