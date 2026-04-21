package com.InternetBankingApplication.Silverstone.Entities;

import java.time.LocalDateTime;

import com.InternetBankingApplication.Silverstone.Enums.RewardTier;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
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
@Table(name = "reward_accounts")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RewardAccount extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long rewardAccountId;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false, unique = true)
    private Customer customer;

    @Column(nullable = false)
    private Long availablePoints = 0L;

    @Column(nullable = false)
    private Long pendingPoints = 0L;

    @Column(nullable = false)
    private Long lifetimeEarnedPoints = 0L;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RewardTier tier = RewardTier.SILVER;

    @Column(nullable = false)
    private boolean active = true;

    @Column(nullable = false)
    private LocalDateTime lastActivityAt = LocalDateTime.now();
}