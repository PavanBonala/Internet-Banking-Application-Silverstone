package com.InternetBankingApplication.Silverstone.Services;

import java.util.List;

import com.InternetBankingApplication.Silverstone.DTOs.InsuranceClaimRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.InsuranceClaimResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.InsurancePolicyRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.InsurancePolicyResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.InsuranceProductResponseDTO;

public interface InsuranceService {

    List<InsuranceProductResponseDTO> getInsuranceProducts();

    InsuranceProductResponseDTO getInsuranceProductByCode(String code);

    InsurancePolicyResponseDTO purchaseInsurance(Long customerId, InsurancePolicyRequestDTO request);

    List<InsurancePolicyResponseDTO> getPoliciesByCustomerId(Long customerId);

    InsurancePolicyResponseDTO getPolicyById(Long policyId);

    InsuranceClaimResponseDTO fileClaim(Long policyId, InsuranceClaimRequestDTO request);
}