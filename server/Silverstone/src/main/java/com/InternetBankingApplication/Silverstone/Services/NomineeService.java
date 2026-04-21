package com.InternetBankingApplication.Silverstone.Services;

import java.util.List;

import com.InternetBankingApplication.Silverstone.DTOs.*;

public interface NomineeService {

    NomineeResponseDTO addNominee(Long customerId, NomineeRequestDTO request);

    List<NomineeResponseDTO> getNominees(Long customerId);

    NomineeResponseDTO updateNominee(Long nomineeId, NomineeRequestDTO request);

    void deleteNominee(Long nomineeId);
}