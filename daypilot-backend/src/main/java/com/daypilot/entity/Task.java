package com.daypilot.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "tasks", indexes = {
    @Index(name = "idx_tasks_user_id", columnList = "user_id"),
    @Index(name = "idx_tasks_scheduled_date", columnList = "scheduled_date"),
    @Index(name = "idx_tasks_status", columnList = "status")
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Task {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private String userId;

    @Column(name = "title", nullable = false)
    private String title;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "priority")
    @Enumerated(EnumType.STRING)
    @Builder.Default
    private Priority priority = Priority.MEDIUM;

    @Column(name = "category")
    private String category;

    @Column(name = "scheduled_date")
    private LocalDate scheduledDate;

    @Column(name = "due_date")
    private LocalDate dueDate;

    @Column(name = "status")
    @Enumerated(EnumType.STRING)
    @Builder.Default
    private TaskStatus status = TaskStatus.PENDING;

    @Column(name = "carry_forward")
    @Builder.Default
    private Boolean carryForward = true;

    @Column(name = "completed_at")
    private OffsetDateTime completedAt;

    @Column(name = "archived_at")
    private OffsetDateTime archivedAt;

    @Column(name = "source")
    private String source; // "manual", "email"

    @Column(name = "source_ref")
    private String sourceRef; // email message id if from email

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private OffsetDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private OffsetDateTime updatedAt;

    public enum Priority {
        LOW, MEDIUM, HIGH, URGENT
    }

    public enum TaskStatus {
        PENDING, COMPLETED, ARCHIVED
    }

    public boolean isOverdue() {
        return dueDate != null
                && status == TaskStatus.PENDING
                && dueDate.isBefore(LocalDate.now());
    }

    public boolean isVisibleOnDate(LocalDate date) {
        if (status == TaskStatus.COMPLETED || status == TaskStatus.ARCHIVED) {
            return false;
        }
        if (scheduledDate == null) return true;
        // Task is visible on its scheduled date and all subsequent days if carry forward is enabled
        if (Boolean.TRUE.equals(carryForward)) {
            return !scheduledDate.isAfter(date);
        }
        return scheduledDate.equals(date);
    }
}
