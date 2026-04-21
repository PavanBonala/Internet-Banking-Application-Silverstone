package com.InternetBankingApplication.Silverstone.Services;

import com.InternetBankingApplication.Silverstone.DTOs.CustomerProfileDTO;
import com.InternetBankingApplication.Silverstone.DTOs.CustomerRegistrationRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.CustomerRegistrationResponseDTO;

public interface CustomerService {
    CustomerRegistrationResponseDTO registerCustomer(CustomerRegistrationRequestDTO request);
    CustomerProfileDTO getProfileByUserId(Long userId);
    CustomerProfileDTO updateProfile(Long customerId, CustomerProfileDTO dto);
}