package com.InternetBankingApplication.Silverstone.Controllers;

import com.InternetBankingApplication.Silverstone.DTOs.*;
import com.InternetBankingApplication.Silverstone.DTOs.TravelOfferResponseDTO;
import com.InternetBankingApplication.Silverstone.Enums.TravelBookingStatus;
import com.InternetBankingApplication.Silverstone.Enums.TravelCategory;
import com.InternetBankingApplication.Silverstone.Services.TravelService;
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
import java.math.BigDecimal;
import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * TravelController - 12 test cases covering all 6 endpoints.
 */
@WebMvcTest(TravelController.class)
@MockBean(JpaMetamodelMappingContext.class)
@Import(SecurityConfig.class)
@DisplayName("Travel Controller Tests")
class TravelControllerTest {

    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;
    @MockBean  TravelService travelService;

    private TravelOfferResponseDTO sampleOffer() {
        TravelOfferResponseDTO o = new TravelOfferResponseDTO();
        o.setCode("MALDIVES50");
        o.setDestination("Maldives");
        o.setCategory(TravelCategory.LUXURY);
        return o;
    }

    private TravelBookingRequestDTO sampleBookingReq() {
        TravelBookingRequestDTO req = new TravelBookingRequestDTO();
        req.setOfferId(1L);
        req.setAccountId(1L);
        req.setBudget(new BigDecimal("50000"));
        req.setTravelDate(java.time.LocalDate.now().plusMonths(1));
        return req;
    }

    private TravelBookingResponseDTO sampleBooking() {
        TravelBookingResponseDTO b = new TravelBookingResponseDTO();
        b.setBookingId(1L);
        b.setDestination("Maldives");
        b.setStatus(TravelBookingStatus.CONFIRMED);
        b.setBudget(new BigDecimal("50000.00"));
        return b;
    }

    // GET /api/travel/offers

    @Test @DisplayName("TRAVEL-1: get offers returns list")
    void getOffers_200() throws Exception {
        Mockito.when(travelService.getOffers()).thenReturn(List.of(sampleOffer()));
        mockMvc.perform(get("/api/travel/offers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
    }

    @Test @DisplayName("TRAVEL-2: empty offers returns empty list")
    void getOffers_empty_200() throws Exception {
        Mockito.when(travelService.getOffers()).thenReturn(List.of());
        mockMvc.perform(get("/api/travel/offers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    // GET /api/travel/offers/{code}

    @Test @DisplayName("TRAVEL-3: get offer by code returns destination")
    void getOfferByCode_found_200() throws Exception {
        Mockito.when(travelService.getOfferByCode("MALDIVES50")).thenReturn(sampleOffer());
        mockMvc.perform(get("/api/travel/offers/MALDIVES50"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("MALDIVES50"));
    }

    @Test @DisplayName("TRAVEL-4: get offer by unknown code - service throws, 500")
    void getOfferByCode_notFound_500() throws Exception {
        Mockito.when(travelService.getOfferByCode("UNKNOWN")).thenThrow(new RuntimeException("Offer not found"));
        mockMvc.perform(get("/api/travel/offers/UNKNOWN"))
                .andExpect(status().is5xxServerError());
    }

    // POST /api/travel/{customerId}

    @Test @DisplayName("TRAVEL-5: valid booking returns CONFIRMED status")
    void bookTravel_valid_200() throws Exception {
        Mockito.when(travelService.bookTravel(eq(1L), any())).thenReturn(sampleBooking());
        mockMvc.perform(post("/api/travel/1").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sampleBookingReq())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CONFIRMED"));
    }

    @Test @DisplayName("TRAVEL-6: booking with no body returns 5xx")
    void bookTravel_noBody_400() throws Exception {
        mockMvc.perform(post("/api/travel/1").contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().is5xxServerError());
    }

    @Test @DisplayName("TRAVEL-7: booking service failure returns 500")
    void bookTravel_serviceError_500() throws Exception {
        Mockito.when(travelService.bookTravel(eq(1L), any())).thenThrow(new RuntimeException("Insufficient balance"));
        mockMvc.perform(post("/api/travel/1").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sampleBookingReq())))
                .andExpect(status().is5xxServerError());
    }

    // GET /api/travel/{customerId}

    @Test @DisplayName("TRAVEL-8: get bookings for customer returns list")
    void getBookings_200() throws Exception {
        Mockito.when(travelService.getBookingsByCustomerId(1L)).thenReturn(List.of(sampleBooking()));
        mockMvc.perform(get("/api/travel/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
    }

    // GET /api/travel/booking/{bookingId}?customerId=x

    @Test @DisplayName("TRAVEL-9: get booking by ID with customerId param returns booking")
    void getBookingById_200() throws Exception {
        Mockito.when(travelService.getBookingById(1L, 1L)).thenReturn(sampleBooking());
        mockMvc.perform(get("/api/travel/booking/1").param("customerId", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.bookingId").value(1));
    }

    @Test @DisplayName("TRAVEL-10: get booking missing customerId param returns error")
    void getBookingById_missingParam_400() throws Exception {
        mockMvc.perform(get("/api/travel/booking/1"))
                .andExpect(status().is5xxServerError());
    }

    // POST /api/travel/{bookingId}/cancel?customerId=x

    @Test @DisplayName("TRAVEL-11: cancel booking with customerId param returns CANCELLED status")
    void cancelBooking_valid_200() throws Exception {
        TravelBookingResponseDTO cancelled = sampleBooking();
        cancelled.setStatus(TravelBookingStatus.CANCELLED);
        Mockito.when(travelService.cancelBooking(eq(1L), eq(1L), any())).thenReturn(cancelled);
        mockMvc.perform(post("/api/travel/1/cancel").param("customerId", "1")
                        .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));
    }

    @Test @DisplayName("TRAVEL-12: cancel booking missing customerId param returns error")
    void cancelBooking_missingParam_400() throws Exception {
        mockMvc.perform(post("/api/travel/1/cancel")
                        .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().is5xxServerError());
    }
}
