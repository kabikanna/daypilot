package com.daypilot.repository;

import com.daypilot.entity.Reminder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ReminderRepository extends JpaRepository<Reminder, UUID> {

    Optional<Reminder> findByIdAndUserId(UUID id, String userId);

    List<Reminder> findByUserIdOrderByRemindAtAsc(String userId);

    @Query("""
        SELECT r FROM Reminder r
        WHERE r.status = 'PENDING'
          AND r.remindAt <= :now
          AND (r.snoozedUntil IS NULL OR r.snoozedUntil <= :now)
        """)
    List<Reminder> findDueReminders(@Param("now") OffsetDateTime now);

    boolean existsByIdAndUserId(UUID id, String userId);
    void deleteByUserId(String userId);
}
