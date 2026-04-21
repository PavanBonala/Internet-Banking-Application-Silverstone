package com.InternetBankingApplication.Silverstone.Controllers;

import java.util.List;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.InternetBankingApplication.Silverstone.DTOs.*;
import com.InternetBankingApplication.Silverstone.Services.NomineeService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/nominees")
@RequiredArgsConstructor
public class NomineeController {

    private final NomineeService nomineeService;

    @PostMapping("/{customerId}")
    public ResponseEntity<NomineeResponseDTO> addNominee(
            @PathVariable Long customerId,
            @Valid @RequestBody NomineeRequestDTO request) {
        return ResponseEntity.ok(nomineeService.addNominee(customerId, request));
    }

    @GetMapping("/{customerId}")
    public ResponseEntity<List<NomineeResponseDTO>> getNominees(
            @PathVariable Long customerId) {
        return ResponseEntity.ok(nomineeService.getNominees(customerId));
    }

    @PutMapping("/{nomineeId}")
    public ResponseEntity<NomineeResponseDTO> updateNominee(
            @PathVariable Long nomineeId,
            @Valid @RequestBody NomineeRequestDTO request) {
        return ResponseEntity.ok(nomineeService.updateNominee(nomineeId, request));
    }

    @DeleteMapping("/{nomineeId}")
    public ResponseEntity<Void> deleteNominee(@PathVariable Long nomineeId) {
        nomineeService.deleteNominee(nomineeId);
        return ResponseEntity.noContent().build();
    }
}