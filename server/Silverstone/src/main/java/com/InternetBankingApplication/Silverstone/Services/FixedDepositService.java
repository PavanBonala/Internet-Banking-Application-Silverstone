package com.InternetBankingApplication.Silverstone.Services;

import java.util.List;

import com.InternetBankingApplication.Silverstone.DTOs.FixedDepositCreateRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.FixedDepositResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.FixedDepositWithdrawalRequestDTO;

public interface FixedDepositService {

    FixedDepositResponseDTO createFixedDeposit(Long customerId, FixedDepositCreateRequestDTO request);

    List<FixedDepositResponseDTO> getFixedDepositsByCustomerId(Long customerId);

    FixedDepositResponseDTO getFixedDepositById(Long fdId);

    FixedDepositResponseDTO withdrawFixedDeposit(Long fdId, FixedDepositWithdrawalRequestDTO request);

    void processMaturedDeposits();
}