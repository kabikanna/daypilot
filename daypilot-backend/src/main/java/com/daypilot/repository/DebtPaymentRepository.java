package com.daypilot.repository;

import com.daypilot.entity.DebtPayment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface DebtPaymentRepository extends JpaRepository<DebtPayment, UUID> {
    List<DebtPayment> findByDebtSliceIdOrderByPaymentDateDescCreatedAtDesc(UUID debtSliceId);
    void deleteByDebtSliceId(UUID debtSliceId);
}
