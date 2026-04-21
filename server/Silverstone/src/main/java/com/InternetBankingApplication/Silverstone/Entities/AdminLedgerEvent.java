package com.InternetBankingApplication.Silverstone.Entities;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "admin_ledger_events")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AdminLedgerEvent extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long adminLedgerEventId;

    @Column(nullable = false, unique = true)
    private String referenceNumber;

    @Column(nullable = false)
    private String eventType;

    @Column(nullable = false)
    private String sourceModule;

    @Column(nullable = false)
    private String direction; // CREDIT, DEBIT, INFO

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal amount = BigDecimal.ZERO;

    private Long customerId;

    private String customerName;

    private String accountNumber;

    @Column(nullable = false)
    private String status; // SUCCESS, PENDING, FAILED, REVIEW

    @Column(nullable = false, length = 2000)
    private String description;

    @Column(nullable = false)
    private LocalDateTime eventAt = LocalDateTime.now();
}