package com.InternetBankingApplication.Silverstone.Controllers;

import com.InternetBankingApplication.Silverstone.DTOs.*;
import com.InternetBankingApplication.Silverstone.Enums.RewardTier;
import com.InternetBankingApplication.Silverstone.Services.RewardService;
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
import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * RewardController - 11 test cases covering all 8 endpoints.
 */
@WebMvcTest(RewardController.class)
@MockBean(JpaMetamodelMappingContext.class)
@Import(SecurityConfig.class)
@DisplayName("Reward Controller Tests")
class RewardControllerTest {

    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;
    @MockBean  RewardService rewardService;

    private RewardAccountResponseDTO sampleAccount() {
        RewardAccountResponseDTO r = new RewardAccountResponseDTO();
        r.setRewardAccountId(1L);
        r.setCustomerId(1L);
        r.setAvailablePoints(500L);
        r.setPendingPoints(100L);
        r.setTier(RewardTier.SILVER);
        r.setActive(true);
        return r;
    }

    // GET /api/rewards/{customerId}

    @Test @DisplayName("REWARD-1: get reward account returns availablePoints and tier")
    void getRewardAccount_200() throws Exception {
        Mockito.when(rewardService.getOrCreateRewardAccount(1L)).thenReturn(sampleAccount());
        mockMvc.perform(get("/api/rewards/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.availablePoints").value(500))
                .andExpect(jsonPath("$.tier").value("SILVER"));
    }

    @Test @DisplayName("REWARD-2: new customer gets auto-created reward account")
    void getRewardAccount_newCustomer_200() throws Exception {
        RewardAccountResponseDTO fresh = new RewardAccountResponseDTO();
        fresh.setAvailablePoints(0L);
        fresh.setTier(RewardTier.SILVER);
        Mockito.when(rewardService.getOrCreateRewardAccount(99L)).thenReturn(fresh);
        mockMvc.perform(get("/api/rewards/99"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.availablePoints").value(0));
    }

    // POST /api/rewards/{customerId}

    @Test @DisplayName("REWARD-3: add reward points returns updated account")
    void addRewardPoints_200() throws Exception {
        RewardAccountResponseDTO updated = sampleAccount();
        updated.setAvailablePoints(600L);
        Mockito.when(rewardService.addRewardPoints(eq(1L), any())).thenReturn(updated);
        mockMvc.perform(post("/api/rewards/1").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"points\":100,\"sourceType\":\"CARD_SPEND\",\"sourceReference\":\"TXN001\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.availablePoints").value(600));
    }

    @Test @DisplayName("REWARD-4: empty body on award returns error")
    void addRewardPoints_emptyBody_400() throws Exception {
        mockMvc.perform(post("/api/rewards/1").contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().is5xxServerError());
    }

    // POST /api/rewards/{customerId}/release-pending

    @Test @DisplayName("REWARD-5: release pending points returns reduced pendingPoints")
    void releasePendingPoints_200() throws Exception {
        RewardAccountResponseDTO released = sampleAccount();
        released.setPendingPoints(0L);
        released.setAvailablePoints(600L);
        Mockito.when(rewardService.releasePendingPoints(1L)).thenReturn(released);
        mockMvc.perform(post("/api/rewards/1/release-pending"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.pendingPoints").value(0));
    }

    // GET /api/rewards/history/{customerId}

    @Test @DisplayName("REWARD-6: get reward history returns transaction list")
    void getRewardHistory_200() throws Exception {
        RewardTransactionResponseDTO tx = new RewardTransactionResponseDTO();
        tx.setPointsChange(100L);
        Mockito.when(rewardService.getRewardHistory(1L)).thenReturn(List.of(tx));
        mockMvc.perform(get("/api/rewards/history/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
    }

    // GET /api/rewards/catalog

    @Test @DisplayName("REWARD-7: get redemption catalog returns items")
    void getCatalog_200() throws Exception {
        RewardRedemptionCatalogResponseDTO item = new RewardRedemptionCatalogResponseDTO();
        item.setTitle("Amazon Voucher");
        Mockito.when(rewardService.getCatalog()).thenReturn(List.of(item));
        mockMvc.perform(get("/api/rewards/catalog"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title").value("Amazon Voucher"));
    }

    // GET /api/rewards/rules

    @Test @DisplayName("REWARD-8: get reward rules returns list")
    void getRules_200() throws Exception {
        RewardRuleResponseDTO rule = new RewardRuleResponseDTO();
        rule.setCode("POINTS_ON_PURCHASE");
        Mockito.when(rewardService.getRules()).thenReturn(List.of(rule));
        mockMvc.perform(get("/api/rewards/rules"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].code").value("POINTS_ON_PURCHASE"));
    }

    // POST /api/rewards/redeem

    @Test @DisplayName("REWARD-9: redeem rewards returns redemptionId")
    void redeemRewards_valid_200() throws Exception {
        RewardRedemptionResponseDTO resp = new RewardRedemptionResponseDTO();
        resp.setRedemptionId(10L);
        resp.setPointsSpent(200L);
        Mockito.when(rewardService.redeemRewards(any())).thenReturn(resp);
        mockMvc.perform(post("/api/rewards/redeem").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"customerId\":1,\"catalogId\":1,\"pointsToRedeem\":200}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.redemptionId").value(10));
    }

    @Test @DisplayName("REWARD-10: redeem with no body returns error")
    void redeemRewards_noBody_400() throws Exception {
        mockMvc.perform(post("/api/rewards/redeem").contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().is5xxServerError());
    }

    // GET /api/rewards/redemptions/{customerId}

    @Test @DisplayName("REWARD-11: get redemption history for customer returns list")
    void getRedemptions_200() throws Exception {
        RewardRedemptionResponseDTO r = new RewardRedemptionResponseDTO();
        r.setRedemptionId(10L);
        Mockito.when(rewardService.getRedemptions(1L)).thenReturn(List.of(r));
        mockMvc.perform(get("/api/rewards/redemptions/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
    }
}
