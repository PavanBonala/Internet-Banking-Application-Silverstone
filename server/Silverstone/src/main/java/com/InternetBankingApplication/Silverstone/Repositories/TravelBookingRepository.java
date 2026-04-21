package com.InternetBankingApplication.Silverstone.Repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.InternetBankingApplication.Silverstone.Entities.TravelBooking;

@Repository
public interface TravelBookingRepository extends JpaRepository<TravelBooking, Long> {
    List<TravelBooking> findByCustomer_CustomerIdOrderByBookedAtDesc(Long customerId);
    Optional<TravelBooking> findByBookingIdAndCustomer_CustomerId(Long bookingId, Long customerId);
}