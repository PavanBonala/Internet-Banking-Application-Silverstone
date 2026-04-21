package com.InternetBankingApplication.Silverstone.Entities;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.InternetBankingApplication.Silverstone.Enums.RewardRedemptionStatus;
import com.InternetBankingApplication.Silverstone.Enums.RewardRedemptionType;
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
@Table(name = "reward_redemptions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RewardRedemption extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long redemptionId;

    @Column(nullable = false, unique = true)
    private String redemptionNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reward_account_id", nullable = false)
    private RewardAccount rewardAccount;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "catalog_id", nullable = false)
    private RewardRedemptionCatalog catalogItem;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "target_account_id")
    private Account targetAccount;

    @Column(nullable = false)
    private Long pointsSpent;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal cashValue = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RewardRedemptionStatus status = RewardRedemptionStatus.COMPLETED;

    @Column(nullable = false)
    private boolean stepUpVerified = false;

    @Column(nullable = false)
    private LocalDateTime requestedAt = LocalDateTime.now();

    private LocalDateTime completedAt;

    @Column(length = 1000)
    private String notes;

    @Column(length = 255)
    private String fulfillmentReference;
}