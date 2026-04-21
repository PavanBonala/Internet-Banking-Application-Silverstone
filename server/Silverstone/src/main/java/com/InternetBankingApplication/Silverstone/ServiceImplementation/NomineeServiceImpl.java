package com.InternetBankingApplication.Silverstone.ServiceImplementation;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.InternetBankingApplication.Silverstone.DTOs.*;
import com.InternetBankingApplication.Silverstone.Entities.*;
import com.InternetBankingApplication.Silverstone.Exceptions.ResourceNotFoundException;
import com.InternetBankingApplication.Silverstone.Repositories.*;
import com.InternetBankingApplication.Silverstone.Services.NomineeService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class NomineeServiceImpl implements NomineeService {

    private final NomineeRepository nomineeRepository;
    private final CustomerRepository customerRepository;

    @Override
    public NomineeResponseDTO addNominee(Long customerId, NomineeRequestDTO request) {

        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));

        Nominee nominee = new Nominee();
        nominee.setCustomer(customer);
        nominee.setNomineeName(request.getNomineeName());
        nominee.setRelationship(request.getRelationship());
        nominee.setContactNumber(request.getContactNumber());
        nominee.setEmail(request.getEmail());
        nominee.setAddress(request.getAddress());
        nominee.setIdProofType(request.getIdProofType());
        nominee.setIdProofNumber(request.getIdProofNumber());

        nominee = nomineeRepository.save(nominee);

        return mapToDTO(nominee);
    }

    @Override
    public List<NomineeResponseDTO> getNominees(Long customerId) {
        return nomineeRepository.findByCustomer_CustomerId(customerId)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public NomineeResponseDTO updateNominee(Long nomineeId, NomineeRequestDTO request) {

        Nominee nominee = nomineeRepository.findById(nomineeId)
                .orElseThrow(() -> new ResourceNotFoundException("Nominee not found"));

        nominee.setNomineeName(request.getNomineeName());
        nominee.setRelationship(request.getRelationship());
        nominee.setContactNumber(request.getContactNumber());
        nominee.setEmail(request.getEmail());
        nominee.setAddress(request.getAddress());

        nominee = nomineeRepository.save(nominee);

        return mapToDTO(nominee);
    }

    @Override
    public void deleteNominee(Long nomineeId) {
        nomineeRepository.deleteById(nomineeId);
    }

    private NomineeResponseDTO mapToDTO(Nominee n) {
        return new NomineeResponseDTO(
                n.getNomineeId(),
                n.getCustomer().getCustomerId(),
                n.getNomineeName(),
                n.getRelationship(),
                n.getContactNumber(),
                n.getEmail(),
                n.getAddress()
        );
    }
}