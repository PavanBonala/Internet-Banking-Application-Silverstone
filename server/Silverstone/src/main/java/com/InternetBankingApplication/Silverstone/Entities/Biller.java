package com.InternetBankingApplication.Silverstone.Entities;

import com.InternetBankingApplication.Silverstone.Enums.BillerCategory;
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
@Table(name = "billers")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Biller extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long billerId;

    @Column(nullable = false, unique = true)
    private String code;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private BillerCategory category;

    @Column(nullable = false)
    private String inputLabel;

    @Column(nullable = false)
    private String validationRegex;

    @Column(nullable = false)
    private boolean active = true;

    @Column(length = 1000)
    private String description;
}