package com.InternetBankingApplication.Silverstone.Services;

import java.util.List;

import com.InternetBankingApplication.Silverstone.DTOs.TravelBookingRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.TravelBookingResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.TravelOfferResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.TravelCancellationRequestDTO;

public interface TravelService {

    List<TravelOfferResponseDTO> getOffers();

    TravelOfferResponseDTO getOfferByCode(String code);

    TravelBookingResponseDTO bookTravel(Long customerId, TravelBookingRequestDTO request);

    List<TravelBookingResponseDTO> getBookingsByCustomerId(Long customerId);

    TravelBookingResponseDTO getBookingById(Long bookingId, Long customerId);

    TravelBookingResponseDTO cancelBooking(Long bookingId, Long customerId, TravelCancellationRequestDTO request);
}