package com.InternetBankingApplication.Silverstone.Services;

import java.math.BigDecimal;

public interface MarketPriceService {
    BigDecimal getLatestPrice(String symbol);
}