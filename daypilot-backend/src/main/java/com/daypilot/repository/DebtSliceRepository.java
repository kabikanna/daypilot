package com.daypilot.repository;

import com.daypilot.entity.DebtSlice;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface DebtSliceRepository extends JpaRepository<DebtSlice, UUID> {
    List<DebtSlice> findByUserIdOrderByCreatedAtDesc(UUID userId);
    void deleteByUserId(UUID userId);
}
