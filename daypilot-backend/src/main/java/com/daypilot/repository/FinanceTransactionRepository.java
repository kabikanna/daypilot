package com.daypilot.repository;

import com.daypilot.entity.FinanceTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface FinanceTransactionRepository extends JpaRepository<FinanceTransaction, UUID> {
    List<FinanceTransaction> findByUserIdAndTransactionDateBetweenOrderByTransactionDateDescCreatedAtDesc(
        String userId, LocalDate start, LocalDate end);
    void deleteByUserId(String userId);
}
