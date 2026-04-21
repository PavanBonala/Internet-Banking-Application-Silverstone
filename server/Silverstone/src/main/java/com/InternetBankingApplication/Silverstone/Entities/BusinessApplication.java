package com.InternetBankingApplication.Silverstone.Entities;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.InternetBankingApplication.Silverstone.Enums.BusinessApplicationStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "business_applications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class BusinessApplication extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long businessApplicationId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @Column(nullable = false)
    private String businessName;

    @Column(nullable = false, unique = true)
    private String registrationNumber;

    @Column(unique = true)
    private String taxId;

    @Column(nullable = false)
    private String industry;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal monthlyRevenue;

    @Column(nullable = false)
    private Integer employeeCount;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "primary_account_id")
    private Account primaryAccount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private BusinessApplicationStatus status = BusinessApplicationStatus.PENDING_REVIEW;

    @Column(length = 2000)
    private String notes;

    @Column(length = 2000)
    private String reviewNotes;

    @Column(length = 255)
    private String reviewedBy;

    private LocalDateTime reviewedAt;

    private LocalDateTime approvedAt;

    private LocalDateTime rejectedAt;
}