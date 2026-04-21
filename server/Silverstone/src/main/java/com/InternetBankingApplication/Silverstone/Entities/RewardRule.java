package com.InternetBankingApplication.Silverstone.Entities;

import java.math.BigDecimal;

import com.InternetBankingApplication.Silverstone.Enums.RewardSourceType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "reward_rules")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RewardRule extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long rewardRuleId;

    @Column(nullable = false, unique = true)
    private String code;

    @Column(nullable = false)
    private String categoryOrTag;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RewardSourceType sourceType = RewardSourceType.OTHER;

    @Column(nullable = false, precision = 19, scale = 4)
    private BigDecimal multiplier = BigDecimal.ONE;

    @Column(nullable = false)
    private boolean active = true;

    @Column(length = 1000)
    private String description;
}