package com.InternetBankingApplication.Silverstone.Entities;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import com.InternetBankingApplication.Silverstone.Enums.InvestmentType;
import com.InternetBankingApplication.Silverstone.Enums.SipFrequency;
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
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "sip_plans")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SipPlan extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long sipId;

    @Column(nullable = false)
    private String fundName;

    @Column(nullable = false)
    private String symbol;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private InvestmentType investmentType;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal amount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SipFrequency frequency;

    @Column(nullable = false)
    private Integer tenureMonths;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SipStatus status = SipStatus.ACTIVE;

    @Column(nullable = false)
    private LocalDate startDate = LocalDate.now().plusDays(1);

    @Column(nullable = false)
    private LocalDate nextExecutionDate = LocalDate.now().plusDays(1);

    private LocalDate endDate;

    @Column(nullable = false)
    private Integer executedInstallments = 0;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal totalContributed = BigDecimal.ZERO;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal referencePrice = BigDecimal.ZERO;

    private Long sourceAccountId;

    @Column(length = 1000)
    private String notes;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @OneToMany(mappedBy = "sipPlan", fetch = FetchType.LAZY)
    private List<SipContribution> contributions = new ArrayList<>();
}