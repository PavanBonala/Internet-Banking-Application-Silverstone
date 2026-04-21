package com.InternetBankingApplication.Silverstone.Services;

import java.util.List;

import com.InternetBankingApplication.Silverstone.DTOs.SipCreateRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.SipResponseDTO;

public interface SipService {

    SipResponseDTO createSip(Long customerId, SipCreateRequestDTO request);

    List<SipResponseDTO> getSipsByCustomerId(Long customerId);

    SipResponseDTO pauseSip(Long sipId);

    SipResponseDTO executeSip(Long sipId);

    List<com.InternetBankingApplication.Silverstone.DTOs.SipContributionDTO> getContributions(Long sipId);
}