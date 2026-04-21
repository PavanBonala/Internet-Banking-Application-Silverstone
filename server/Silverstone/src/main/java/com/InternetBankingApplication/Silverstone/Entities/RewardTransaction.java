package com.InternetBankingApplication.Silverstone.Entities;

import java.time.LocalDateTime;

import com.InternetBankingApplication.Silverstone.Enums.RewardSourceType;
import com.InternetBankingApplication.Silverstone.Enums.RewardTransactionType;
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
@Table(name = "reward_transactions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RewardTransaction extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long rewardTransactionId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reward_account_id", nullable = false)
    private RewardAccount rewardAccount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RewardTransactionType transactionType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RewardSourceType sourceType = RewardSourceType.OTHER;

    @Column(nullable = false)
    private Long pointsChange;

    @Column(nullable = false)
    private Long remainingPoints;

    @Column(nullable = false)
    private boolean pending = false;

    @Column(nullable = false)
    private LocalDateTime postedAt = LocalDateTime.now();

    @Column(nullable = false)
    private LocalDateTime expiryDate;

    @Column(length = 2000)
    private String description;

    @Column(length = 255)
    private String sourceReference;

    @Column(length = 255)
    private String metaReference;
}