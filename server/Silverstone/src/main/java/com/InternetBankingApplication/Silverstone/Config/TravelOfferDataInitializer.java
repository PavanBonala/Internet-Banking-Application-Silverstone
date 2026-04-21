package com.InternetBankingApplication.Silverstone.Config;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.InternetBankingApplication.Silverstone.Entities.TravelOffer;
import com.InternetBankingApplication.Silverstone.Enums.TravelCategory;
import com.InternetBankingApplication.Silverstone.Repositories.TravelOfferRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class TravelOfferDataInitializer implements CommandLineRunner {

    private final TravelOfferRepository travelOfferRepository;

    @Override
    public void run(String... args) {
        if (travelOfferRepository.count() > 0) {
            return;
        }

        List<TravelOffer> offers = List.of(
                offer("sapphire-city-break", "Sapphire City Break", "New York", TravelCategory.CITY_BREAK, 150000, true, true, true, true, true,
                        "Premium city escape with hotel and flight guidance.",
                        "Curated business-friendly and leisure-friendly urban trip."),
                offer("amethyst-family-escape", "Amethyst Family Escape", "Goa", TravelCategory.FAMILY, 90000, true, true, true, false, false,
                        "Family-focused beach holiday offer.",
                        "Hotel, flight, and family-friendly holiday planning."),
                offer("platinum-luxury-stay", "Platinum Luxury Stay", "Dubai", TravelCategory.LUXURY, 250000, true, true, true, true, true,
                        "Luxury stay aligned with premium banking customers.",
                        "Hotel-first premium itinerary with concierge feel."),
                offer("business-flex", "Business Flex Trip", "London", TravelCategory.BUSINESS, 220000, true, true, true, true, true,
                        "Business travel option for work trips.",
                        "Designed for premium business travel journeys."),
                offer("flight-only-value", "Flight Only Value", "Singapore", TravelCategory.FLIGHT_ONLY, 80000, false, true, false, false, false,
                        "Flight-focused booking option.",
                        "Quick booking for short international trips."),
                offer("hotel-collection-premium", "Hotel Collection Premium", "Bali", TravelCategory.HOTEL_ONLY, 180000, true, false, true, true, false,
                        "Premium hotel-led travel choice.",
                        "Great for stay-focused bookings and resort getaways."),
                offer("cruise-escape", "Cruise Escape", "Mediterranean", TravelCategory.CRUISE, 400000, true, true, true, true, true,
                        "Cruise-led premium travel package.",
                        "Luxury travel experience inspired by high-end banking travel portals."),
                offer("car-rental-roadtrip", "Road Trip Car Rental", "California", TravelCategory.CAR_RENTAL, 65000, false, false, true, false, false,
                        "Car rental bundle for road trips.",
                        "Flexible ground transport for travel planning."),
                offer("adventure-weekend", "Adventure Weekend", "Manali", TravelCategory.ADVENTURE, 70000, true, true, false, false, false,
                        "Adventure trip option for leisure travel.",
                        "Balanced for active travelers."),
                offer("wellness-retreat", "Wellness Retreat", "Kerala", TravelCategory.WELLNESS, 120000, true, true, true, false, true,
                        "Wellness and relaxation getaway.",
                        "Premium lifestyle travel with calm, curated experiences.")
        );

        travelOfferRepository.saveAll(offers);
    }

    private TravelOffer offer(
            String code,
            String title,
            String destination,
            TravelCategory category,
            double recommendedBudget,
            boolean hotelIncluded,
            boolean flightIncluded,
            boolean protectionEligible,
            boolean loungeEligible,
            boolean featured,
            String description,
            String benefitsSummary) {

        TravelOffer offer = new TravelOffer();
        offer.setCode(code);
        offer.setTitle(title);
        offer.setDestination(destination);
        offer.setCategory(category);
        offer.setRecommendedBudget(BigDecimal.valueOf(recommendedBudget));
        offer.setHotelIncluded(hotelIncluded);
        offer.setFlightIncluded(flightIncluded);
        offer.setProtectionEligible(protectionEligible);
        offer.setLoungeEligible(loungeEligible);
        offer.setFeatured(featured);
        offer.setDescription(description);
        offer.setBenefitsSummary(benefitsSummary);
        offer.setActive(true);
        return offer;
    }
}