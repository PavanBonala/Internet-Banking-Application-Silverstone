package com.InternetBankingApplication.Silverstone.ServiceImplementation;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.InternetBankingApplication.Silverstone.DTOs.TravelBookingRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.TravelBookingResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.TravelOfferResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.TravelCancellationRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.RewardEarnRequestDTO;
import com.InternetBankingApplication.Silverstone.Entities.Account;
import com.InternetBankingApplication.Silverstone.Entities.Customer;
import com.InternetBankingApplication.Silverstone.Entities.TravelBooking;
import com.InternetBankingApplication.Silverstone.Entities.TravelOffer;
import com.InternetBankingApplication.Silverstone.Enums.AccountStatus;
import com.InternetBankingApplication.Silverstone.Enums.RewardSourceType;
import com.InternetBankingApplication.Silverstone.Enums.TravelBookingStatus;
import com.InternetBankingApplication.Silverstone.Exceptions.AccountNotActiveException;
import com.InternetBankingApplication.Silverstone.Exceptions.InsufficientBalanceException;
import com.InternetBankingApplication.Silverstone.Exceptions.ResourceNotFoundException;
import com.InternetBankingApplication.Silverstone.Repositories.AccountRepository;
import com.InternetBankingApplication.Silverstone.Repositories.CustomerRepository;
import com.InternetBankingApplication.Silverstone.Repositories.TravelBookingRepository;
import com.InternetBankingApplication.Silverstone.Repositories.TravelOfferRepository;
import com.InternetBankingApplication.Silverstone.Enums.TransactionType;
import com.InternetBankingApplication.Silverstone.Services.AccountService;
import com.InternetBankingApplication.Silverstone.Services.RewardService;
import com.InternetBankingApplication.Silverstone.Services.TravelService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TravelServiceImpl implements TravelService {

    private final TravelOfferRepository travelOfferRepository;
    private final TravelBookingRepository travelBookingRepository;
    private final CustomerRepository customerRepository;
    private final AccountRepository accountRepository;
    private final RewardService rewardService;
    private final AccountService accountService;

    @Override
    @Transactional(readOnly = true)
    public List<TravelOfferResponseDTO> getOffers() {
        return travelOfferRepository.findByActiveTrueOrderByFeaturedDescTitleAsc()
                .stream()
                .map(this::toOfferDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public TravelOfferResponseDTO getOfferByCode(String code) {
        TravelOffer offer = travelOfferRepository.findByCodeAndActiveTrue(code)
                .orElseThrow(() -> new ResourceNotFoundException("Travel offer not found: " + code));
        return toOfferDto(offer);
    }

    @Override
    @Transactional
    public TravelBookingResponseDTO bookTravel(Long customerId, TravelBookingRequestDTO request) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + customerId));

        TravelOffer offer = travelOfferRepository.findById(request.getOfferId())
                .orElseThrow(() -> new ResourceNotFoundException("Travel offer not found with ID: " + request.getOfferId()));

        Account account = accountRepository.findById(request.getAccountId())
                .orElseThrow(() -> new ResourceNotFoundException("Account not found with ID: " + request.getAccountId()));

        if (account.getCustomer() == null || !account.getCustomer().getCustomerId().equals(customerId)) {
            throw new IllegalArgumentException("Account does not belong to this customer");
        }

        if (account.getStatus() != AccountStatus.ACTIVE) {
            throw new AccountNotActiveException("Account is not active");
        }

        if (request.getTravelDate().isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("Travel date cannot be in the past");
        }

        if (request.getReturnDate() != null && request.getReturnDate().isBefore(request.getTravelDate())) {
            throw new IllegalArgumentException("Return date cannot be before the travel date");
        }

        BigDecimal budget = request.getBudget().setScale(2, RoundingMode.HALF_UP);

        if (account.getBalance().compareTo(budget) < 0) {
            throw new InsufficientBalanceException("Insufficient balance for travel booking");
        }

        account.setBalance(account.getBalance().subtract(budget));
        accountRepository.save(account);

        TravelBooking booking = new TravelBooking();
        booking.setBookingNumber(generateBookingNumber());
        booking.setPnr(generatePnr());
        booking.setCustomer(customer);
        booking.setAccount(account);
        booking.setOffer(offer);
        booking.setDestination(request.getDestination() == null || request.getDestination().isBlank()
                ? offer.getDestination()
                : request.getDestination().trim());
        booking.setTravelDate(request.getTravelDate());
        booking.setReturnDate(request.getReturnDate());
        booking.setBudget(budget);
        booking.setHotelName(request.getHotelName());
        booking.setFlightNumber(request.getFlightNumber());
        booking.setStatus(TravelBookingStatus.CONFIRMED);
        booking.setTravelProtectionOptIn(request.isTravelProtectionOptIn());
        booking.setProtectionReference(request.isTravelProtectionOptIn() ? generateProtectionReference() : null);
        booking.setNotes(request.getNotes());
        booking.setBookedAt(LocalDateTime.now());

        booking = travelBookingRepository.save(booking);

        // ── Record transaction in ledger ────────────────────────────────────────
        try {
            accountService.recordTransaction(account.getAccountId(), budget, TransactionType.TRAVEL,
                    "Travel booking: " + offer.getTitle() + " → " + booking.getDestination()
                    + " [" + booking.getBookingNumber() + "]");
        } catch (Exception ignored) {}

        // ── Award travel reward points ──────────────────────────────────────────
        // Base: 1pt per ₹10 spent; bonus: +100 if lounge-eligible, +50 if protection opted-in
        try {
            long basePoints = Math.max(1L, budget.longValue() / 10L);
            long bonusPoints = (offer.isLoungeEligible() ? 100L : 0L)
                    + (request.isTravelProtectionOptIn() ? 50L : 0L);
            long totalPoints = basePoints + bonusPoints;

            RewardEarnRequestDTO rewardRequest = new RewardEarnRequestDTO();
            rewardRequest.setPoints(totalPoints);
            rewardRequest.setSourceType(RewardSourceType.TRAVEL);
            rewardRequest.setCategoryOrTag("TRAVEL");
            rewardRequest.setSourceReference(booking.getBookingNumber());
            rewardRequest.setDescription("Travel booking to " + booking.getDestination()
                    + " (" + offer.getTitle() + ")"
                    + (bonusPoints > 0 ? " + " + bonusPoints + " bonus pts" : ""));
            rewardRequest.setPending(false);
            rewardService.addRewardPoints(customerId, rewardRequest);
        } catch (Exception ignored) {
            // Reward award is non-critical; booking succeeds regardless
        }

        return toBookingDto(booking);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TravelBookingResponseDTO> getBookingsByCustomerId(Long customerId) {
        return travelBookingRepository.findByCustomer_CustomerIdOrderByBookedAtDesc(customerId)
                .stream()
                .map(this::toBookingDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public TravelBookingResponseDTO getBookingById(Long bookingId, Long customerId) {
        TravelBooking booking = travelBookingRepository.findByBookingIdAndCustomer_CustomerId(bookingId, customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Travel booking not found with ID: " + bookingId));
        return toBookingDto(booking);
    }

    @Override
    @Transactional
    public TravelBookingResponseDTO cancelBooking(Long bookingId, Long customerId, TravelCancellationRequestDTO request) {
        TravelBooking booking = travelBookingRepository.findByBookingIdAndCustomer_CustomerId(bookingId, customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Travel booking not found with ID: " + bookingId));

        if (booking.getStatus() == TravelBookingStatus.CANCELLED) {
            throw new IllegalStateException("Booking is already cancelled");
        }

        long daysBeforeTravel = ChronoUnit.DAYS.between(LocalDate.now(), booking.getTravelDate());

        BigDecimal refundRate;
        if (daysBeforeTravel >= 30) {
            refundRate = BigDecimal.valueOf(0.90);
        } else if (daysBeforeTravel >= 7) {
            refundRate = BigDecimal.valueOf(0.75);
        } else {
            refundRate = BigDecimal.valueOf(0.50);
        }

        BigDecimal refundAmount = booking.getBudget().multiply(refundRate).setScale(2, RoundingMode.HALF_UP);
        BigDecimal cancellationFee = booking.getBudget().subtract(refundAmount).setScale(2, RoundingMode.HALF_UP);

        Account account = booking.getAccount();
        account.setBalance(account.getBalance().add(refundAmount));
        accountRepository.save(account);

        booking.setStatus(TravelBookingStatus.CANCELLED);
        booking.setCancellationReason(request != null && request.getReason() != null && !request.getReason().isBlank()
                ? request.getReason().trim()
                : "Cancelled by customer");
        booking.setCancelledAt(LocalDateTime.now());
        booking.setRefundAmount(refundAmount);
        booking.setCancellationFee(cancellationFee);

        booking = travelBookingRepository.save(booking);
        return toBookingDto(booking);
    }

    private TravelOfferResponseDTO toOfferDto(TravelOffer offer) {
        return new TravelOfferResponseDTO(
                offer.getOfferId(),
                offer.getCode(),
                offer.getTitle(),
                offer.getDestination(),
                offer.getCategory(),
                offer.getDescription(),
                offer.getBenefitsSummary(),
                offer.getRecommendedBudget(),
                offer.isHotelIncluded(),
                offer.isFlightIncluded(),
                offer.isProtectionEligible(),
                offer.isLoungeEligible(),
                offer.isFeatured()
        );
    }

    private TravelBookingResponseDTO toBookingDto(TravelBooking booking) {
        return new TravelBookingResponseDTO(
                booking.getBookingId(),
                booking.getBookingNumber(),
                booking.getPnr(),
                booking.getCustomer().getCustomerId(),
                booking.getAccount().getAccountId(),
                booking.getAccount().getAccountNumber(),
                booking.getOffer().getOfferId(),
                booking.getOffer().getTitle(),
                booking.getDestination(),
                booking.getOffer().getCategory(),
                booking.getTravelDate(),
                booking.getReturnDate(),
                booking.getBudget(),
                booking.getHotelName(),
                booking.getFlightNumber(),
                booking.getStatus(),
                booking.isTravelProtectionOptIn(),
                booking.getProtectionReference(),
                booking.getCancellationFee(),
                booking.getRefundAmount(),
                booking.getNotes(),
                booking.getCancellationReason(),
                booking.getBookedAt(),
                booking.getCancelledAt()
        );
    }

    private String generateBookingNumber() {
        return "TRV-" + UUID.randomUUID().toString().replace("-", "").substring(0, 10).toUpperCase();
    }

    private String generatePnr() {
        return "PNR-" + UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
    }

    private String generateProtectionReference() {
        return "TP-" + UUID.randomUUID().toString().replace("-", "").substring(0, 10).toUpperCase();
    }
}