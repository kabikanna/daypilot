package com.daypilot.controller;

import com.daypilot.security.DayPilotUserPrincipal;
import com.daypilot.service.DebtSliceService;
import com.daypilot.service.DebtSliceService.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/debt-slices")
@RequiredArgsConstructor
public class DebtSliceController {

    private final DebtSliceService service;

    private UUID userId(DayPilotUserPrincipal principal) {
        return UUID.fromString(principal.getUserId());
    }

    @GetMapping
    public List<SliceDto> getAll(@AuthenticationPrincipal DayPilotUserPrincipal principal) {
        return service.getAll(userId(principal));
    }

    @PostMapping
    public SliceDto create(@AuthenticationPrincipal DayPilotUserPrincipal principal,
                           @RequestBody CreateSliceRequest req) {
        return service.create(userId(principal), req);
    }

    @PutMapping("/{id}")
    public SliceDto update(@AuthenticationPrincipal DayPilotUserPrincipal principal,
                           @PathVariable UUID id, @RequestBody CreateSliceRequest req) {
        return service.update(userId(principal), id, req);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal DayPilotUserPrincipal principal,
                                       @PathVariable UUID id) {
        service.delete(userId(principal), id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/settle")
    public SliceDto settle(@AuthenticationPrincipal DayPilotUserPrincipal principal,
                           @PathVariable UUID id) {
        return service.settle(userId(principal), id);
    }

    @PostMapping("/{id}/payments")
    public SliceDto addPayment(@AuthenticationPrincipal DayPilotUserPrincipal principal,
                               @PathVariable UUID id, @RequestBody AddPaymentRequest req) {
        return service.addPayment(userId(principal), id, req);
    }

    @DeleteMapping("/{id}/payments/{paymentId}")
    public SliceDto deletePayment(@AuthenticationPrincipal DayPilotUserPrincipal principal,
                                  @PathVariable UUID id, @PathVariable UUID paymentId) {
        return service.deletePayment(userId(principal), id, paymentId);
    }
}
