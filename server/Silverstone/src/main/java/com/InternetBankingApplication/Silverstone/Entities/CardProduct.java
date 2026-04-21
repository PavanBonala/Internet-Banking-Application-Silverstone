package com.InternetBankingApplication.Silverstone.Entities;

import java.math.BigDecimal;

import com.InternetBankingApplication.Silverstone.Enums.CardCategory;
import com.InternetBankingApplication.Silverstone.Enums.CardFamily;
import com.InternetBankingApplication.Silverstone.Enums.CardNetworkBrand;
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
@Table(name = "card_products")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CardProduct extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long productId;

    @Column(nullable = false, unique = true)
    private String slug;

    @Column(nullable = false)
    private String productName;

    @Column(nullable = false, length = 1000)
    private String shortDescription;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CardFamily cardFamily;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CardCategory category;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CardNetworkBrand networkBrand;

    @Column(nullable = false)
    private boolean creditCheckRequired = false;

    @Column(nullable = false)
    private boolean linkedAccountRequired = false;

    @Column(nullable = false)
    private boolean virtualCardEnabled = true;

    @Column(nullable = false)
    private boolean emiEnabled = false;

    @Column(nullable = false)
    private boolean forexEnabled = false;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal annualFee = BigDecimal.ZERO;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal joiningFee = BigDecimal.ZERO;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal defaultCreditLimit = BigDecimal.ZERO;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal maxCreditLimit = BigDecimal.ZERO;

    @Column(nullable = false)
    private Integer minCreditScore = 0;

    @Column(length = 1000)
    private String benefitsSummary;

    @Column(nullable = false)
    private boolean active = true;
}