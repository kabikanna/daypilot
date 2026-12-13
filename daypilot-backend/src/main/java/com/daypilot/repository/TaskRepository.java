package com.daypilot.repository;

import com.daypilot.entity.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface TaskRepository extends JpaRepository<Task, UUID> {

    List<Task> findByUserIdOrderByCreatedAtDesc(String userId);

    Optional<Task> findByIdAndUserId(UUID id, String userId);

    // All pending tasks visible on a given date (carry-forward logic)
    @Query("""
        SELECT t FROM Task t
        WHERE t.userId = :userId
          AND t.status = 'PENDING'
          AND (
            t.scheduledDate IS NULL
            OR (t.carryForward = true AND t.scheduledDate <= :date)
            OR (t.carryForward = false AND t.scheduledDate = :date)
          )
        ORDER BY
          CASE t.priority
            WHEN 'URGENT' THEN 1
            WHEN 'HIGH' THEN 2
            WHEN 'MEDIUM' THEN 3
            WHEN 'LOW' THEN 4
          END,
          t.dueDate ASC NULLS LAST,
          t.createdAt DESC
        """)
    List<Task> findPendingTasksForDate(@Param("userId") String userId, @Param("date") LocalDate date);

    @Query("""
        SELECT t FROM Task t
        WHERE t.userId = :userId
          AND t.status = 'PENDING'
          AND t.dueDate < :today
        ORDER BY t.dueDate ASC
        """)
    List<Task> findOverdueTasks(@Param("userId") String userId, @Param("today") LocalDate today);

    @Query("""
        SELECT t FROM Task t
        WHERE t.userId = :userId
          AND t.status = 'COMPLETED'
        ORDER BY t.completedAt DESC
        """)
    List<Task> findCompletedTasks(@Param("userId") String userId);

    long countByUserIdAndStatus(String userId, Task.TaskStatus status);

    @Query("""
        SELECT COUNT(t) FROM Task t
        WHERE t.userId = :userId
          AND t.status = 'COMPLETED'
          AND CAST(t.completedAt AS date) = :date
        """)
    long countCompletedOnDate(@Param("userId") String userId, @Param("date") LocalDate date);

    @Query("""
        SELECT COUNT(t) FROM Task t
        WHERE t.userId = :userId
          AND t.status = 'PENDING'
          AND t.dueDate < :today
        """)
    long countOverdueForUser(@Param("userId") String userId, @Param("today") LocalDate today);

    boolean existsByIdAndUserId(UUID id, String userId);
    void deleteByUserId(String userId);
}
