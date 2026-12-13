package com.daypilot.repository;

import com.daypilot.entity.HabitCompletion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface HabitCompletionRepository extends JpaRepository<HabitCompletion, UUID> {

    Optional<HabitCompletion> findByHabitIdAndCompletionDate(UUID habitId, LocalDate date);

    boolean existsByHabitIdAndCompletionDate(UUID habitId, LocalDate date);

    List<HabitCompletion> findByHabitIdOrderByCompletionDateDesc(UUID habitId);

    List<HabitCompletion> findByHabitIdAndCompletionDateBetweenOrderByCompletionDateAsc(
            UUID habitId, LocalDate start, LocalDate end);

    @Query("SELECT hc.completionDate FROM HabitCompletion hc WHERE hc.habitId = :habitId ORDER BY hc.completionDate DESC")
    List<LocalDate> findCompletionDatesByHabitId(@Param("habitId") UUID habitId);

    long countByHabitId(UUID habitId);

    @Query("""
        SELECT hc FROM HabitCompletion hc
        WHERE hc.userId = :userId
          AND hc.completionDate = :date
        """)
    List<HabitCompletion> findByUserIdAndDate(@Param("userId") String userId, @Param("date") LocalDate date);
    void deleteByUserId(String userId);
}
