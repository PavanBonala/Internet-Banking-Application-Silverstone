package com.InternetBankingApplication.Silverstone.Entities;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "fraud_alerts")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class FraudAlert extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long fraudAlertId;

    @Column(nullable = false, unique = true)
    private String referenceKey;

    @Column(nullable = false)
    private String alertType;

    @Column(nullable = false)
    private String severity; // LOW, MEDIUM, HIGH, CRITICAL

    @Column(nullable = false)
    private String status; // OPEN, INVESTIGATING, RESOLVED

    @Column(nullable = false)
    private String summary;

    private Long customerId;

    private String customerName;

    private String accountNumber;

    private String moduleName;

    @Column(nullable = false)
    private String source;

    @Column(nullable = false)
    private Double riskScore = 0.0;

    private String resolvedBy;

    private LocalDateTime resolvedAt;

    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(length = 2000)
    private String notes;
}