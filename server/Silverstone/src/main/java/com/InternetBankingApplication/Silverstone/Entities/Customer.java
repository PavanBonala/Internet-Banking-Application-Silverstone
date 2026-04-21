package com.InternetBankingApplication.Silverstone.Entities;

import java.time.LocalDate;

import com.InternetBankingApplication.Silverstone.Enums.Gender;
import com.InternetBankingApplication.Silverstone.Enums.GovtIDType;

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
@Table(name = "customers")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Customer extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long customerId;

    @Column(nullable = false)
    private String customerName;

    @Column(nullable = false, unique = true)
    private String phoneNo;

    @Column(nullable = false, unique = true)
    private String emailId;

    @Column(nullable = false)
    private Integer age;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Gender gender;

    // ── Extended KYC fields ──────────────────────────────────────────────────

    /** Date of birth */
    private LocalDate dateOfBirth;

    /** Father's / guardian's name */
    private String fatherName;

    /** Mother's name */
    private String motherName;

    /** Marital status: SINGLE / MARRIED / DIVORCED / WIDOWED */
    private String maritalStatus;

    /** Spouse name (optional) */
    private String spouseName;

    /** Nationality */
    private String nationality;

    /** Occupation / profession */
    private String occupation;

    /** Annual income (approximate, stored as string for flexibility) */
    private String annualIncome;

    /** Source of funds */
    private String sourceOfFunds;

    /** Permanent address line 1 */
    private String addressLine1;

    /** Permanent address line 2 */
    private String addressLine2;

    /** City */
    private String city;

    /** State */
    private String state;

    /** PIN / Postal code */
    private String pinCode;

    /** Country */
    private String country;

    /** Government-issued ID type (primary KYC document) */
    @Enumerated(EnumType.STRING)
    private GovtIDType govtIdType;

    /**
     * Government-issued ID number.
     * For Aadhaar: stored as masked value (XXXX-XXXX-1234) on the server side.
     */
    private String govtIdNumber;

    /**
     * Path / reference to the uploaded KYC document.
     * Optional — not required at registration, can be uploaded later.
     */
    private String kycDocumentPath;

    /** Secondary ID type (e.g. PAN for income verification) */
    @Enumerated(EnumType.STRING)
    private GovtIDType secondaryIdType;

    /** Secondary ID number */
    private String secondaryIdNumber;

    /** Whether the KYC is verified by admin */
    @Column(nullable = false)
    private boolean kycVerified = false;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;
}