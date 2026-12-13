package com.daypilot.repository;

import com.daypilot.entity.FoodLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface FoodLogRepository extends JpaRepository<FoodLog, UUID> {
    List<FoodLog> findByUserIdAndDateOrderByCreatedAtAsc(String userId, LocalDate date);
    List<FoodLog> findByUserIdAndDateBetweenOrderByDateAsc(String userId, LocalDate from, LocalDate to);
    Optional<FoodLog> findByIdAndUserId(UUID id, String userId);
    void deleteByUserId(String userId);
}
