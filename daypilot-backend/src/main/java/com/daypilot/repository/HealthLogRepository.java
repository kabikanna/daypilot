package com.daypilot.repository;

import com.daypilot.entity.HealthLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface HealthLogRepository extends JpaRepository<HealthLog, UUID> {
    Optional<HealthLog> findByUserIdAndDate(String userId, LocalDate date);
    List<HealthLog> findByUserIdAndDateBetweenOrderByDateDesc(String userId, LocalDate from, LocalDate to);
    void deleteByUserId(String userId);
}
