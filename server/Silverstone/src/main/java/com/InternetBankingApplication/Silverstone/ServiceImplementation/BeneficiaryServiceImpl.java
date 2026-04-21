package com.InternetBankingApplication.Silverstone.ServiceImplementation;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.InternetBankingApplication.Silverstone.DTOs.BeneficiaryRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.BeneficiaryResponseDTO;
import com.InternetBankingApplication.Silverstone.Entities.Beneficiary;
import com.InternetBankingApplication.Silverstone.Entities.Customer;
import com.InternetBankingApplication.Silverstone.Exceptions.InvalidCredentialsException;
import com.InternetBankingApplication.Silverstone.Exceptions.ResourceNotFoundException;
import com.InternetBankingApplication.Silverstone.Repositories.BeneficiaryRepository;
import com.InternetBankingApplication.Silverstone.Repositories.CustomerRepository;
import com.InternetBankingApplication.Silverstone.Services.BeneficiaryService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class BeneficiaryServiceImpl implements BeneficiaryService {

    private final BeneficiaryRepository beneficiaryRepository;
    private final CustomerRepository customerRepository;

    @Override
    @Transactional
    public BeneficiaryResponseDTO addBeneficiary(Long customerId, BeneficiaryRequestDTO request) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + customerId));

        if (beneficiaryRepository.existsByCustomer_CustomerIdAndAccountNumber(customerId, request.getAccountNumber())) {
            throw new InvalidCredentialsException("Beneficiary already exists for this account number");
        }

        Beneficiary beneficiary = new Beneficiary();
        beneficiary.setCustomer(customer);
        beneficiary.setBeneficiaryName(request.getBeneficiaryName());
        beneficiary.setAccountNumber(request.getAccountNumber());
        beneficiary.setAccountHolderName(request.getAccountHolderName());
        beneficiary.setBankName(request.getBankName());
        beneficiary.setIfscCode(request.getIfscCode());
        beneficiary.setNickname(request.getNickname());
        beneficiary.setVerified(true);

        beneficiary = beneficiaryRepository.save(beneficiary);
        return toDto(beneficiary);
    }

    @Override
    public List<BeneficiaryResponseDTO> getBeneficiariesByCustomerId(Long customerId) {
        return beneficiaryRepository.findByCustomer_CustomerIdOrderByCreatedAtDesc(customerId)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public BeneficiaryResponseDTO getBeneficiaryById(Long beneficiaryId) {
        Beneficiary beneficiary = beneficiaryRepository.findById(beneficiaryId)
                .orElseThrow(() -> new ResourceNotFoundException("Beneficiary not found with ID: " + beneficiaryId));
        return toDto(beneficiary);
    }

    @Override
    @Transactional
    public BeneficiaryResponseDTO updateBeneficiary(Long beneficiaryId, BeneficiaryRequestDTO request) {
        Beneficiary beneficiary = beneficiaryRepository.findById(beneficiaryId)
                .orElseThrow(() -> new ResourceNotFoundException("Beneficiary not found with ID: " + beneficiaryId));

        beneficiary.setBeneficiaryName(request.getBeneficiaryName());
        beneficiary.setAccountNumber(request.getAccountNumber());
        beneficiary.setAccountHolderName(request.getAccountHolderName());
        beneficiary.setBankName(request.getBankName());
        beneficiary.setIfscCode(request.getIfscCode());
        beneficiary.setNickname(request.getNickname());

        beneficiary = beneficiaryRepository.save(beneficiary);
        return toDto(beneficiary);
    }

    @Override
    @Transactional
    public void deleteBeneficiary(Long beneficiaryId) {
        Beneficiary beneficiary = beneficiaryRepository.findById(beneficiaryId)
                .orElseThrow(() -> new ResourceNotFoundException("Beneficiary not found with ID: " + beneficiaryId));
        beneficiaryRepository.delete(beneficiary);
    }

    private BeneficiaryResponseDTO toDto(Beneficiary beneficiary) {
        return new BeneficiaryResponseDTO(
                beneficiary.getBeneficiaryId(),
                beneficiary.getCustomer().getCustomerId(),
                beneficiary.getBeneficiaryName(),
                beneficiary.getAccountNumber(),
                beneficiary.getAccountHolderName(),
                beneficiary.getBankName(),
                beneficiary.getIfscCode(),
                beneficiary.getNickname(),
                beneficiary.isVerified(),
                beneficiary.getCreatedAt()
        );
    }
}