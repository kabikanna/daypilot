package com.daypilot.service;

import com.daypilot.entity.DebtPayment;
import com.daypilot.entity.DebtSlice;
import com.daypilot.repository.DebtPaymentRepository;
import com.daypilot.repository.DebtSliceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@Service
@RequiredArgsConstructor
public class DebtSliceService {

    private final DebtSliceRepository sliceRepo;
    private final DebtPaymentRepository paymentRepo;

    // â”€â”€ DTOs â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    public record PaymentDto(String id, BigDecimal amount, String paymentDate, String notes) {}

    public record SliceDto(
        String id, String label, String personName, String type,
        BigDecimal totalAmount, BigDecimal repaidAmount, BigDecimal outstandingAmount,
        boolean settled, String createdDate, String notes,
        List<PaymentDto> payments
    ) {}

    public record CreateSliceRequest(
        String label, String personName, String type,
        BigDecimal totalAmount, String createdDate, String notes
    ) {}

    public record AddPaymentRequest(BigDecimal amount, String paymentDate, String notes) {}

    // â”€â”€ Queries â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    public List<SliceDto> getAll(UUID userId) {
        return sliceRepo.findByUserIdOrderByCreatedAtDesc(userId)
            .stream().map(s -> toDto(s, paymentRepo.findByDebtSliceIdOrderByPaymentDateDescCreatedAtDesc(s.getId())))
            .toList();
    }

    // â”€â”€ Commands â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    @Transactional
    public SliceDto create(UUID userId, CreateSliceRequest req) {
        DebtSlice slice = DebtSlice.builder()
            .userId(userId)
            .label(req.label())
            .personName(req.personName())
            .type(req.type() != null ? req.type() : "BORROWED")
            .totalAmount(req.totalAmount())
            .createdDate(req.createdDate() != null ? LocalDate.parse(req.createdDate()) : LocalDate.now())
            .notes(req.notes())
            .settled(false)
            .build();
        slice = sliceRepo.save(slice);
        return toDto(slice, Collections.emptyList());
    }

    @Transactional
    public SliceDto update(UUID userId, UUID sliceId, CreateSliceRequest req) {
        DebtSlice slice = sliceRepo.findById(sliceId)
            .filter(s -> s.getUserId().equals(userId))
            .orElseThrow(() -> new NoSuchElementException("Slice not found"));
        slice.setLabel(req.label());
        slice.setPersonName(req.personName());
        slice.setType(req.type() != null ? req.type() : slice.getType());
        slice.setTotalAmount(req.totalAmount());
        if (req.createdDate() != null) slice.setCreatedDate(LocalDate.parse(req.createdDate()));
        slice.setNotes(req.notes());
        slice = sliceRepo.save(slice);
        return toDto(slice, paymentRepo.findByDebtSliceIdOrderByPaymentDateDescCreatedAtDesc(sliceId));
    }

    @Transactional
    public void delete(UUID userId, UUID sliceId) {
        sliceRepo.findById(sliceId)
            .filter(s -> s.getUserId().equals(userId))
            .ifPresent(sliceRepo::delete);
    }

    @Transactional
    public SliceDto settle(UUID userId, UUID sliceId) {
        DebtSlice slice = sliceRepo.findById(sliceId)
            .filter(s -> s.getUserId().equals(userId))
            .orElseThrow(() -> new NoSuchElementException("Slice not found"));
        slice.setSettled(true);
        slice = sliceRepo.save(slice);
        return toDto(slice, paymentRepo.findByDebtSliceIdOrderByPaymentDateDescCreatedAtDesc(sliceId));
    }

    @Transactional
    public SliceDto addPayment(UUID userId, UUID sliceId, AddPaymentRequest req) {
        DebtSlice slice = sliceRepo.findById(sliceId)
            .filter(s -> s.getUserId().equals(userId))
            .orElseThrow(() -> new NoSuchElementException("Slice not found"));
        DebtPayment payment = DebtPayment.builder()
            .debtSliceId(sliceId)
            .amount(req.amount())
            .paymentDate(req.paymentDate() != null ? LocalDate.parse(req.paymentDate()) : LocalDate.now())
            .notes(req.notes())
            .build();
        paymentRepo.save(payment);
        return toDto(slice, paymentRepo.findByDebtSliceIdOrderByPaymentDateDescCreatedAtDesc(sliceId));
    }

    @Transactional
    public SliceDto deletePayment(UUID userId, UUID sliceId, UUID paymentId) {
        DebtSlice slice = sliceRepo.findById(sliceId)
            .filter(s -> s.getUserId().equals(userId))
            .orElseThrow(() -> new NoSuchElementException("Slice not found"));
        paymentRepo.deleteById(paymentId);
        return toDto(slice, paymentRepo.findByDebtSliceIdOrderByPaymentDateDescCreatedAtDesc(sliceId));
    }

    // â”€â”€ Helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    private SliceDto toDto(DebtSlice s, List<DebtPayment> payments) {
        BigDecimal repaid = payments.stream()
            .map(DebtPayment::getAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal outstanding = s.getTotalAmount().subtract(repaid).max(BigDecimal.ZERO);
        List<PaymentDto> payDtos = payments.stream()
            .map(p -> new PaymentDto(p.getId().toString(), p.getAmount(), p.getPaymentDate().toString(), p.getNotes()))
            .toList();
        return new SliceDto(
            s.getId().toString(), s.getLabel(), s.getPersonName(), s.getType(),
            s.getTotalAmount(), repaid, outstanding,
            s.isSettled(), s.getCreatedDate().toString(), s.getNotes(), payDtos
        );
    }
}

