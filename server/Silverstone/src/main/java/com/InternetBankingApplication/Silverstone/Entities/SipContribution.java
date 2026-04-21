package com.InternetBankingApplication.Silverstone.Entities;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import com.InternetBankingApplication.Silverstone.Enums.SipStatus;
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
@Table(name = "sip_contributions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SipContribution extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long contributionId;

    @Column(nullable = false, unique = true)
    private String referenceId;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal amount;

    @Column(nullable = false, precision = 19, scale = 6)
    private BigDecimal unitsPurchased;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal pricePerUnit;

    @Column(nullable = false)
    private LocalDate contributionDate = LocalDate.now();

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SipStatus status = SipStatus.ACTIVE;

    @Column(length = 1000)
    private String remarks;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sip_id", nullable = false)
    private SipPlan sipPlan;

    @Column(nullable = false)
    private LocalDateTime createdAtTimestamp = LocalDateTime.now();
}