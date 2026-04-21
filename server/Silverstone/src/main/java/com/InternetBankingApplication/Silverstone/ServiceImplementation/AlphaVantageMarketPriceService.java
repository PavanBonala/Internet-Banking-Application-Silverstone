package com.InternetBankingApplication.Silverstone.ServiceImplementation;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.InternetBankingApplication.Silverstone.Services.MarketPriceService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AlphaVantageMarketPriceService implements MarketPriceService {

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${alphavantage.api.key:demo}")
    private String apiKey;

    @Override
public BigDecimal getLatestPrice(String symbol) {
    String normalizedSymbol = symbol == null ? "" : symbol.trim().toUpperCase();

    if (normalizedSymbol.isBlank()) {
        throw new IllegalArgumentException("Symbol is required");
    }

    String url = UriComponentsBuilder
            .fromHttpUrl("https://www.alphavantage.co/query")
            .queryParam("function", "GLOBAL_QUOTE")
            .queryParam("symbol", normalizedSymbol)
            .queryParam("apikey", apiKey)
            .toUriString();

    try {
        String json = restTemplate.getForObject(url, String.class);
        JsonNode root = objectMapper.readTree(json);
        JsonNode quote = root.path("Global Quote");
        String priceText = quote.path("05. price").asText(null);

        if (priceText == null || priceText.isBlank()) {
            String note = root.path("Note").asText(null);
            String errorMessage = root.path("Error Message").asText(null);

            if (note != null && !note.isBlank()) {
                throw new IllegalStateException("Market data provider rate limit reached.");
            }
            if (errorMessage != null && !errorMessage.isBlank()) {
                throw new IllegalStateException("Market data provider rejected the symbol.");
            }

            throw new IllegalStateException("Price not found for symbol: " + normalizedSymbol);
        }

        return new BigDecimal(priceText).setScale(2, RoundingMode.HALF_UP);
    } catch (Exception ex) {
        throw new IllegalStateException("Unable to fetch live price for symbol: " + normalizedSymbol, ex);
    }
}
}