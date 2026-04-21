package com.InternetBankingApplication.Silverstone.Services;

import java.util.List;

import com.InternetBankingApplication.Silverstone.DTOs.BeneficiaryRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.BeneficiaryResponseDTO;

public interface BeneficiaryService {

    BeneficiaryResponseDTO addBeneficiary(Long customerId, BeneficiaryRequestDTO request);

    List<BeneficiaryResponseDTO> getBeneficiariesByCustomerId(Long customerId);

    BeneficiaryResponseDTO getBeneficiaryById(Long beneficiaryId);

    BeneficiaryResponseDTO updateBeneficiary(Long beneficiaryId, BeneficiaryRequestDTO request);

    void deleteBeneficiary(Long beneficiaryId);
}