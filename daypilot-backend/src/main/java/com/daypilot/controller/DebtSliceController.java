package com.daypilot.controller;

import com.daypilot.service.DebtSliceService;
import com.daypilot.service.DebtSliceService.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/debt-slices")
@RequiredArgsConstructor
public class DebtSliceController {

    private final DebtSliceService service;

    private UUID userId(Jwt jwt) { return UUID.fromString(jwt.getSubject()); }

    @GetMapping
    public List<SliceDto> getAll(@AuthenticationPrincipal Jwt jwt) {
        return service.getAll(userId(jwt));
    }

    @PostMapping
    public SliceDto create(@AuthenticationPrincipal Jwt jwt, @RequestBody CreateSliceRequest req) {
        return service.create(userId(jwt), req);
    }

    @PutMapping("/{id}")
    public SliceDto update(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id,
                           @RequestBody CreateSliceRequest req) {
        return service.update(userId(jwt), id, req);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id) {
        service.delete(userId(jwt), id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/settle")
    public SliceDto settle(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id) {
        return service.settle(userId(jwt), id);
    }

    @PostMapping("/{id}/payments")
    public SliceDto addPayment(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id,
                               @RequestBody AddPaymentRequest req) {
        return service.addPayment(userId(jwt), id, req);
    }

    @DeleteMapping("/{id}/payments/{paymentId}")
    public SliceDto deletePayment(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id,
                                  @PathVariable UUID paymentId) {
        return service.deletePayment(userId(jwt), id, paymentId);
    }
}
