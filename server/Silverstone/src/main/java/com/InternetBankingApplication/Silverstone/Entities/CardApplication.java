package com.InternetBankingApplication.Silverstone.Entities;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.InternetBankingApplication.Silverstone.Enums.CardApplicationStatus;
import com.InternetBankingApplication.Silverstone.Enums.CardFamily;
import com.InternetBankingApplication.Silverstone.Enums.CardNetworkBrand;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "card_applications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CardApplication extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long applicationId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private CardProduct product;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "linked_account_id")
    private Account linkedAccount;

    @Column(nullable = false)
    private String embossName;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal requestedLimit = BigDecimal.ZERO;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal initialLoadAmount = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CardApplicationStatus status = CardApplicationStatus.PENDING_REVIEW;

    @Column(length = 1000)
    private String decisionReason;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal approvedLimit = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    private CardFamily cardFamily;

    @Enumerated(EnumType.STRING)
    private CardNetworkBrand networkBrand;

    @Column(nullable = false)
    private LocalDateTime appliedAt = LocalDateTime.now();

    private LocalDateTime reviewedAt;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "issued_card_id")
    private IssuedCard issuedCard;
}