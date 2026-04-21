package com.InternetBankingApplication.Silverstone.Services;

import java.util.List;

import com.InternetBankingApplication.Silverstone.DTOs.*;

public interface InvestmentService {

    InvestmentQuoteDTO getQuote(String symbol);

    InvestmentResponseDTO buyInvestment(Long customerId, InvestmentBuyRequestDTO request);

    InvestmentResponseDTO sellInvestment(Long investmentId);

    InvestmentPortfolioResponseDTO getPortfolio(Long customerId);
}