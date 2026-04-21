package com.InternetBankingApplication.Silverstone.ServiceImplementation;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.InternetBankingApplication.Silverstone.DTOs.CustomerProfileDTO;
import com.InternetBankingApplication.Silverstone.DTOs.CustomerRegistrationRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.CustomerRegistrationResponseDTO;
import com.InternetBankingApplication.Silverstone.Entities.Customer;
import com.InternetBankingApplication.Silverstone.Entities.User;
import com.InternetBankingApplication.Silverstone.Exceptions.InvalidCredentialsException;
import com.InternetBankingApplication.Silverstone.Exceptions.ResourceNotFoundException;
import com.InternetBankingApplication.Silverstone.Repositories.CustomerRepository;
import com.InternetBankingApplication.Silverstone.Repositories.UserRepository;
import com.InternetBankingApplication.Silverstone.Services.CustomerService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CustomerServiceImpl implements CustomerService {

    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public CustomerRegistrationResponseDTO registerCustomer(CustomerRegistrationRequestDTO request) {

        if (customerRepository.findByEmailId(request.getEmailId()).isPresent()) {
            throw new InvalidCredentialsException("Email already registered");
        }

        if (customerRepository.findByPhoneNo(request.getPhoneNo()).isPresent()) {
            throw new InvalidCredentialsException("Phone number already registered");
        }

        User user = new User();
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole("USER");
        user.setEnabled(true);
        user = userRepository.save(user);

        Customer customer = new Customer();
        customer.setCustomerName(request.getCustomerName());
        customer.setEmailId(request.getEmailId());
        customer.setPhoneNo(request.getPhoneNo());
        customer.setAge(request.getAge());
        customer.setGender(request.getGender());
        customer.setUser(user);

        // Extended KYC fields
        customer.setDateOfBirth(request.getDateOfBirth());
        customer.setFatherName(request.getFatherName());
        customer.setMotherName(request.getMotherName());
        customer.setMaritalStatus(request.getMaritalStatus());
        customer.setSpouseName(request.getSpouseName());
        customer.setNationality(request.getNationality() != null ? request.getNationality() : "Indian");
        customer.setOccupation(request.getOccupation());
        customer.setAnnualIncome(request.getAnnualIncome());
        customer.setSourceOfFunds(request.getSourceOfFunds());
        customer.setAddressLine1(request.getAddressLine1());
        customer.setAddressLine2(request.getAddressLine2());
        customer.setCity(request.getCity());
        customer.setState(request.getState());
        customer.setPinCode(request.getPinCode());
        customer.setCountry(request.getCountry() != null ? request.getCountry() : "India");
        customer.setGovtIdType(request.getGovtIdType());
        customer.setGovtIdNumber(request.getGovtIdNumber());
        customer.setSecondaryIdType(request.getSecondaryIdType());
        customer.setSecondaryIdNumber(request.getSecondaryIdNumber());
        customer.setKycVerified(false);

        customer = customerRepository.save(customer);

        return new CustomerRegistrationResponseDTO(
                "Customer registered successfully",
                true,
                user.getUserId(),
                customer.getCustomerId()
        );
    }

    @Override
    public CustomerProfileDTO getProfileByUserId(Long userId) {
        Customer customer = customerRepository.findByUser_UserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found for user ID: " + userId));

        CustomerProfileDTO dto = new CustomerProfileDTO();
        dto.setCustomerId(customer.getCustomerId());
        dto.setCustomerName(customer.getCustomerName());
        dto.setEmailId(customer.getEmailId());
        dto.setPhoneNo(customer.getPhoneNo());
        dto.setAge(customer.getAge());
        dto.setGender(customer.getGender());
        dto.setUserId(customer.getUser().getUserId());
        dto.setRole(customer.getUser().getRole());

        dto.setDateOfBirth(customer.getDateOfBirth());
        dto.setFatherName(customer.getFatherName());
        dto.setMotherName(customer.getMotherName());
        dto.setMaritalStatus(customer.getMaritalStatus());
        dto.setSpouseName(customer.getSpouseName());
        dto.setNationality(customer.getNationality());
        dto.setOccupation(customer.getOccupation());
        dto.setAnnualIncome(customer.getAnnualIncome());
        dto.setSourceOfFunds(customer.getSourceOfFunds());
        dto.setAddressLine1(customer.getAddressLine1());
        dto.setAddressLine2(customer.getAddressLine2());
        dto.setCity(customer.getCity());
        dto.setState(customer.getState());
        dto.setPinCode(customer.getPinCode());
        dto.setCountry(customer.getCountry());
        dto.setGovtIdType(customer.getGovtIdType());
        dto.setGovtIdNumber(customer.getGovtIdNumber());
        dto.setSecondaryIdType(customer.getSecondaryIdType());
        dto.setSecondaryIdNumber(customer.getSecondaryIdNumber());
        dto.setKycVerified(customer.isKycVerified());

        return dto;
    }

    @Override
    @Transactional
    public CustomerProfileDTO updateProfile(Long customerId, CustomerProfileDTO dto) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found: " + customerId));

        // Safe updatable fields — name, phone, email require uniqueness checks
        if (dto.getPhoneNo() != null && !dto.getPhoneNo().equals(customer.getPhoneNo())) {
            customerRepository.findByPhoneNo(dto.getPhoneNo()).ifPresent(c -> {
                if (!c.getCustomerId().equals(customerId))
                    throw new InvalidCredentialsException("Phone number already in use");
            });
            customer.setPhoneNo(dto.getPhoneNo());
        }
        if (dto.getEmailId() != null && !dto.getEmailId().equals(customer.getEmailId())) {
            customerRepository.findByEmailId(dto.getEmailId()).ifPresent(c -> {
                if (!c.getCustomerId().equals(customerId))
                    throw new InvalidCredentialsException("Email already in use");
            });
            customer.setEmailId(dto.getEmailId());
        }
        if (dto.getCustomerName() != null) customer.setCustomerName(dto.getCustomerName());
        if (dto.getAge() != null)          customer.setAge(dto.getAge());
        if (dto.getGender() != null)       customer.setGender(dto.getGender());
        if (dto.getDateOfBirth() != null)  customer.setDateOfBirth(dto.getDateOfBirth());
        if (dto.getFatherName() != null)   customer.setFatherName(dto.getFatherName());
        if (dto.getMotherName() != null)   customer.setMotherName(dto.getMotherName());
        if (dto.getMaritalStatus() != null) customer.setMaritalStatus(dto.getMaritalStatus());
        if (dto.getSpouseName() != null)   customer.setSpouseName(dto.getSpouseName());
        if (dto.getNationality() != null)  customer.setNationality(dto.getNationality());
        if (dto.getOccupation() != null)   customer.setOccupation(dto.getOccupation());
        if (dto.getAnnualIncome() != null) customer.setAnnualIncome(dto.getAnnualIncome());
        if (dto.getSourceOfFunds() != null) customer.setSourceOfFunds(dto.getSourceOfFunds());
        if (dto.getAddressLine1() != null) customer.setAddressLine1(dto.getAddressLine1());
        if (dto.getAddressLine2() != null) customer.setAddressLine2(dto.getAddressLine2());
        if (dto.getCity() != null)         customer.setCity(dto.getCity());
        if (dto.getState() != null)        customer.setState(dto.getState());
        if (dto.getPinCode() != null)      customer.setPinCode(dto.getPinCode());
        if (dto.getCountry() != null)      customer.setCountry(dto.getCountry());

        customer = customerRepository.save(customer);
        return getProfileByUserId(customer.getUser().getUserId());
    }
}