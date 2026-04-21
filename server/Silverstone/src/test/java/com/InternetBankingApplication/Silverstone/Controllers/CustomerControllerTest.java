package com.InternetBankingApplication.Silverstone.Controllers;

import com.InternetBankingApplication.Silverstone.DTOs.*;
import com.InternetBankingApplication.Silverstone.Enums.Gender;
import com.InternetBankingApplication.Silverstone.Services.CustomerService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.data.jpa.mapping.JpaMetamodelMappingContext;
import org.springframework.context.annotation.Import;
import com.InternetBankingApplication.Silverstone.Config.SecurityConfig;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * CustomerController - 10 test cases covering all 3 endpoints.
 */
@WebMvcTest(CustomerController.class)
@MockBean(JpaMetamodelMappingContext.class)
@Import(SecurityConfig.class)
@DisplayName("Customer Controller Tests")
class CustomerControllerTest {

    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;
    @MockBean  CustomerService customerService;

    private CustomerRegistrationRequestDTO validReg() {
        CustomerRegistrationRequestDTO r = new CustomerRegistrationRequestDTO();
        r.setCustomerName("John Doe");
        r.setEmailId("john@example.com");
        r.setPhoneNo("9876543210");
        r.setAge(25);
        r.setGender(Gender.MALE);
        r.setPassword("Password@123");
        return r;
    }

    private CustomerRegistrationResponseDTO regResp() {
        CustomerRegistrationResponseDTO r = new CustomerRegistrationResponseDTO();
        r.setCustomerId(1L);
        r.setUserId(10L);
        r.setSuccess(true);
        r.setMessage("Customer registered successfully");
        return r;
    }

    private CustomerProfileDTO profile() {
        CustomerProfileDTO p = new CustomerProfileDTO();
        p.setCustomerId(1L);
        p.setCustomerName("John Doe");
        p.setEmailId("john@example.com");
        p.setPhoneNo("9876543210");
        return p;
    }

    // POST /api/customers/register

    @Test @DisplayName("CUST-1: register with all required fields returns 200 with customerId")
    void register_valid_200() throws Exception {
        Mockito.when(customerService.registerCustomer(any())).thenReturn(regResp());
        mockMvc.perform(post("/api/customers/register").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validReg())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.customerId").value(1))
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test @DisplayName("CUST-2: register with blank name returns 400")
    void register_blankName_400() throws Exception {
        CustomerRegistrationRequestDTO req = validReg();
        req.setCustomerName("");
        mockMvc.perform(post("/api/customers/register").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    @Test @DisplayName("CUST-3: register with invalid email returns 400")
    void register_invalidEmail_400() throws Exception {
        CustomerRegistrationRequestDTO req = validReg();
        req.setEmailId("not-an-email");
        mockMvc.perform(post("/api/customers/register").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    @Test @DisplayName("CUST-4: register with age under 18 returns 400")
    void register_underAge_400() throws Exception {
        CustomerRegistrationRequestDTO req = validReg();
        req.setAge(16);
        mockMvc.perform(post("/api/customers/register").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    @Test @DisplayName("CUST-5: register with duplicate email - service throws, returns 500")
    void register_duplicateEmail_500() throws Exception {
        Mockito.when(customerService.registerCustomer(any())).thenThrow(new RuntimeException("Email already exists"));
        mockMvc.perform(post("/api/customers/register").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validReg())))
                .andExpect(status().is5xxServerError());
    }

    // GET /api/customers/by-user/{userId}

    @Test @DisplayName("CUST-6: get profile by valid userId returns customer profile")
    void getProfileByUserId_valid_200() throws Exception {
        Mockito.when(customerService.getProfileByUserId(10L)).thenReturn(profile());
        mockMvc.perform(get("/api/customers/by-user/10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.emailId").value("john@example.com"))
                .andExpect(jsonPath("$.customerId").value(1));
    }

    @Test @DisplayName("CUST-7: get profile for unknown userId - service throws, returns 500")
    void getProfileByUserId_unknown_500() throws Exception {
        Mockito.when(customerService.getProfileByUserId(999L)).thenThrow(new RuntimeException("User not found"));
        mockMvc.perform(get("/api/customers/by-user/999"))
                .andExpect(status().is5xxServerError());
    }

    // PUT /api/customers/{customerId}

    @Test @DisplayName("CUST-8: update profile returns updated phoneNo")
    void updateProfile_valid_200() throws Exception {
        CustomerProfileDTO dto = profile();
        dto.setPhoneNo("9999999999");
        Mockito.when(customerService.updateProfile(eq(1L), any())).thenReturn(dto);
        mockMvc.perform(put("/api/customers/1").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.phoneNo").value("9999999999"));
    }

    @Test @DisplayName("CUST-9: update non-existent customer - service throws, returns 500")
    void updateProfile_notFound_500() throws Exception {
        Mockito.when(customerService.updateProfile(eq(999L), any())).thenThrow(new RuntimeException("Customer not found"));
        mockMvc.perform(put("/api/customers/999").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(profile())))
                .andExpect(status().is5xxServerError());
    }

    @Test @DisplayName("CUST-10: update returns same customerId as path")
    void updateProfile_returnsCorrectId() throws Exception {
        Mockito.when(customerService.updateProfile(eq(1L), any())).thenReturn(profile());
        mockMvc.perform(put("/api/customers/1").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(profile())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.customerId").value(1));
    }
}
