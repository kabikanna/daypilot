package com.daypilot.repository;

import com.daypilot.entity.Habit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface HabitRepository extends JpaRepository<Habit, UUID> {

    List<Habit> findByUserIdAndIsActiveTrueOrderByCreatedAtAsc(String userId);

    Optional<Habit> findByIdAndUserId(UUID id, String userId);

    boolean existsByIdAndUserId(UUID id, String userId);
    void deleteByUserId(String userId);
}
