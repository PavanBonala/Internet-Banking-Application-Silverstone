package com.InternetBankingApplication.Silverstone.Entities;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import com.InternetBankingApplication.Silverstone.Enums.CardCategory;
import com.InternetBankingApplication.Silverstone.Enums.CardFamily;
import com.InternetBankingApplication.Silverstone.Enums.CardNetworkBrand;
import com.InternetBankingApplication.Silverstone.Enums.IssuedCardStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "issued_cards")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class IssuedCard extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long cardId;

    @Column(nullable = false, unique = true)
    private String cardToken;

    @Column(nullable = false)
    private String cardNumberMasked;

    @Column(nullable = false)
    private String last4Digits;

    @Column(nullable = false)
    private String embossName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CardFamily cardFamily;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CardCategory category;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CardNetworkBrand networkBrand;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private IssuedCardStatus status = IssuedCardStatus.INACTIVE;

    @Column(nullable = false)
    private Integer expiryMonth;

    @Column(nullable = false)
    private Integer expiryYear;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal creditLimit = BigDecimal.ZERO;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal outstandingBalance = BigDecimal.ZERO;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal availableLimit = BigDecimal.ZERO;

    @Column(nullable = false)
    private boolean virtualCard = true;

    @Column(nullable = false)
    private boolean locked = false;

    private LocalDate activatedAt;
    private LocalDate blockedAt;
    private LocalDate replacedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private CardProduct product;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "linked_account_id")
    private Account linkedAccount;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "application_id", nullable = false, unique = true)
    private CardApplication application;

    @Column(nullable = false)
    private LocalDateTime issuedAt = LocalDateTime.now();
}