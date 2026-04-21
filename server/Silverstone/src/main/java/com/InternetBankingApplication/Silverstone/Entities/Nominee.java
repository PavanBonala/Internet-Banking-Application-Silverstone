package com.InternetBankingApplication.Silverstone.Entities;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "nominees")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Nominee extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long nomineeId;

    @Column(nullable = false)
    private String nomineeName;

    @Column(nullable = false)
    private String relationship;

    @Column(nullable = false)
    private String contactNumber;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false)
    private String address;

    private String idProofType;
    private String idProofNumber;

    @Column(nullable = false)
    private boolean verified = true;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;
}