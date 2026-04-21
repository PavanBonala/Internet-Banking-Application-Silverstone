package com.InternetBankingApplication.Silverstone.Entities;

import java.math.BigDecimal;

import com.InternetBankingApplication.Silverstone.Enums.RewardRedemptionType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Enumerated;
import jakarta.persistence.EnumType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "reward_redemption_catalog")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RewardRedemptionCatalog extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long catalogId;

    @Column(nullable = false, unique = true)
    private String code;

    @Column(nullable = false)
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RewardRedemptionType redemptionType;

    @Column(nullable = false)
    private Long pointsCost;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal cashValue = BigDecimal.ZERO;

    @Column(nullable = false)
    private boolean active = true;

    @Column(nullable = false)
    private boolean requiresStepUpVerification = false;

    @Column(length = 255)
    private String partnerName;

    @Column(length = 2000)
    private String description;

    @Column(length = 2000)
    private String termsSummary;

    @Column(nullable = false)
    private Integer displayOrder = 0;
}