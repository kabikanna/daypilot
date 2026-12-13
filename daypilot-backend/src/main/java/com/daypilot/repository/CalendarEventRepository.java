package com.daypilot.repository;

import com.daypilot.entity.CalendarEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CalendarEventRepository extends JpaRepository<CalendarEvent, UUID> {

    Optional<CalendarEvent> findByIdAndUserId(UUID id, String userId);

    @Query("""
        SELECT e FROM CalendarEvent e
        WHERE e.userId = :userId
          AND e.startTime >= :start
          AND e.startTime < :end
        ORDER BY e.startTime ASC
        """)
    List<CalendarEvent> findByUserIdAndDateRange(
            @Param("userId") String userId,
            @Param("start") OffsetDateTime start,
            @Param("end") OffsetDateTime end);

    boolean existsByIdAndUserId(UUID id, String userId);
    void deleteByUserId(String userId);
}
