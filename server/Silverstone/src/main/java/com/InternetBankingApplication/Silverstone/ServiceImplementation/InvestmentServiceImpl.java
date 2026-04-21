package com.InternetBankingApplication.Silverstone.ServiceImplementation;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.InternetBankingApplication.Silverstone.DTOs.InvestmentBuyRequestDTO;
import com.InternetBankingApplication.Silverstone.DTOs.InvestmentPortfolioResponseDTO;
import com.InternetBankingApplication.Silverstone.DTOs.InvestmentQuoteDTO;
import com.InternetBankingApplication.Silverstone.DTOs.InvestmentResponseDTO;
import com.InternetBankingApplication.Silverstone.Entities.Customer;
import com.InternetBankingApplication.Silverstone.Entities.Investment;
import com.InternetBankingApplication.Silverstone.Enums.InvestmentStatus;
import com.InternetBankingApplication.Silverstone.Enums.InvestmentType;
import com.InternetBankingApplication.Silverstone.Exceptions.ResourceNotFoundException;
import com.InternetBankingApplication.Silverstone.Repositories.CustomerRepository;
import com.InternetBankingApplication.Silverstone.Repositories.InvestmentRepository;
import com.InternetBankingApplication.Silverstone.Services.InvestmentService;
import com.InternetBankingApplication.Silverstone.Services.MarketPriceService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class InvestmentServiceImpl implements InvestmentService {

    private final InvestmentRepository investmentRepository;
    private final CustomerRepository customerRepository;
    private final MarketPriceService marketPriceService;

    @Override
    public InvestmentQuoteDTO getQuote(String symbol) {
        BigDecimal price = marketPriceService.getLatestPrice(symbol);
        return new InvestmentQuoteDTO(symbol, price, "ALPHA_VANTAGE", LocalDateTime.now());
    }

    @Override
    @Transactional
    public InvestmentResponseDTO buyInvestment(Long customerId, InvestmentBuyRequestDTO request) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + customerId));

        BigDecimal purchasePrice = resolvePurchasePrice(request);

        Investment investment = new Investment();
        investment.setCustomer(customer);
        investment.setAssetName(request.getAssetName());
        investment.setSymbol(request.getSymbol().trim().toUpperCase());
        investment.setInvestmentType(request.getInvestmentType());
        investment.setQuantity(request.getQuantity());
        investment.setPurchasePrice(purchasePrice);
        investment.setCurrentPrice(purchasePrice);
        investment.setSalePrice(BigDecimal.ZERO);
        investment.setStatus(InvestmentStatus.ACTIVE);
        investment.setPurchaseDate(LocalDate.now());
        investment.setNotes(request.getNotes());

        investment = investmentRepository.save(investment);
        return toDto(investment);
    }

    @Override
    @Transactional
    public InvestmentResponseDTO sellInvestment(Long investmentId) {
        Investment investment = investmentRepository.findById(investmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Investment not found with ID: " + investmentId));

        if (investment.getStatus() == InvestmentStatus.SOLD) {
            throw new IllegalStateException("Investment is already sold");
        }

        BigDecimal salePrice = resolveCurrentPriceForSale(investment);
        investment.setSalePrice(salePrice);
        investment.setCurrentPrice(salePrice);
        investment.setStatus(InvestmentStatus.SOLD);
        investment.setSaleDate(LocalDate.now());

        investment = investmentRepository.save(investment);
        return toDto(investment);
    }

    @Override
    public InvestmentPortfolioResponseDTO getPortfolio(Long customerId) {
        List<Investment> holdings = investmentRepository.findByCustomer_CustomerIdOrderByPurchaseDateDesc(customerId);

        List<InvestmentResponseDTO> response = holdings.stream()
                .map(this::toDto)
                .collect(Collectors.toList());

        BigDecimal totalInvested = response.stream()
                .filter(item -> item.getStatus() == InvestmentStatus.ACTIVE)
                .map(InvestmentResponseDTO::getInvestedAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal currentValue = response.stream()
                .filter(item -> item.getStatus() == InvestmentStatus.ACTIVE)
                .map(InvestmentResponseDTO::getCurrentValue)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal gainLoss = currentValue.subtract(totalInvested);

        return new InvestmentPortfolioResponseDTO(customerId, response, totalInvested, currentValue, gainLoss);
    }

    private BigDecimal resolvePurchasePrice(InvestmentBuyRequestDTO request) {
        InvestmentType type = request.getInvestmentType();

        if (type == InvestmentType.STOCKS || type == InvestmentType.ETF) {
            try {
                return marketPriceService.getLatestPrice(request.getSymbol().trim().toUpperCase());
            } catch (Exception ex) {
                if (request.getPurchasePrice() != null) {
                    return request.getPurchasePrice().setScale(2, RoundingMode.HALF_UP);
                }
                throw ex;
            }
        }

        if (request.getPurchasePrice() != null) {
            return request.getPurchasePrice().setScale(2, RoundingMode.HALF_UP);
        }

        throw new IllegalArgumentException("Purchase price is required for this investment type");
    }

    private BigDecimal resolveCurrentPriceForSale(Investment investment) {
        if (investment.getInvestmentType() == InvestmentType.STOCKS
                || investment.getInvestmentType() == InvestmentType.ETF) {
            try {
                return marketPriceService.getLatestPrice(investment.getSymbol());
            } catch (Exception ex) {
                return investment.getCurrentPrice();
            }
        }

        return investment.getCurrentPrice();
    }

    private InvestmentResponseDTO toDto(Investment investment) {
        BigDecimal displayPrice = investment.getStatus() == InvestmentStatus.SOLD && investment.getSalePrice() != null
                ? investment.getSalePrice()
                : resolveDisplayPrice(investment);

        BigDecimal investedAmount = investment.getPurchasePrice()
                .multiply(investment.getQuantity())
                .setScale(2, RoundingMode.HALF_UP);

        BigDecimal currentValue = displayPrice
                .multiply(investment.getQuantity())
                .setScale(2, RoundingMode.HALF_UP);

        BigDecimal gainLoss = currentValue.subtract(investedAmount).setScale(2, RoundingMode.HALF_UP);

        return new InvestmentResponseDTO(
                investment.getInvestmentId(),
                investment.getCustomer().getCustomerId(),
                investment.getAssetName(),
                investment.getSymbol(),
                investment.getInvestmentType(),
                investment.getQuantity(),
                investment.getPurchasePrice(),
                displayPrice,
                investedAmount,
                currentValue,
                gainLoss,
                investment.getStatus(),
                investment.getPurchaseDate(),
                investment.getSaleDate(),
                investment.getNotes()
        );
    }

    private BigDecimal resolveDisplayPrice(Investment investment) {
        if (investment.getStatus() == InvestmentStatus.ACTIVE
                && (investment.getInvestmentType() == InvestmentType.STOCKS
                || investment.getInvestmentType() == InvestmentType.ETF)) {
            try {
                return marketPriceService.getLatestPrice(investment.getSymbol());
            } catch (Exception ex) {
                return investment.getCurrentPrice();
            }
        }

        return investment.getCurrentPrice();
    }
}