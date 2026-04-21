package com.InternetBankingApplication.Silverstone.Entities;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "credit_profiles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CreditProfile extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long creditProfileId;

    @Column(nullable = false)
    private Integer creditScore = 700;

    @Column(nullable = false)
    private Integer cibilScore = 700;

    @Column(nullable = false)
    private Double utilizationRatio = 0.0;

    @Column(nullable = false)
    private Integer totalAccounts = 0;

    @Column(nullable = false)
    private Integer activeLoans = 0;

    @Column(nullable = false)
    private Integer onTimePayments = 0;

    @Column(nullable = false)
    private Integer latePayments = 0;

    @Column(nullable = false)
    private Double monthlyAverageBalance = 0.0;

    @Column(nullable = false)
    private LocalDateTime lastEvaluatedAt = LocalDateTime.now();

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false, unique = true)
    private Customer customer;
}