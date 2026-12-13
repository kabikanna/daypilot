package com.daypilot.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "habit_completions",
    uniqueConstraints = @UniqueConstraint(columnNames = {"habit_id", "completion_date"}),
    indexes = {
        @Index(name = "idx_habit_completions_habit_id", columnList = "habit_id"),
        @Index(name = "idx_habit_completions_user_id", columnList = "user_id"),
        @Index(name = "idx_habit_completions_date", columnList = "completion_date")
    })
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class HabitCompletion {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "habit_id", nullable = false)
    private UUID habitId;

    @Column(name = "user_id", nullable = false)
    private String userId;

    @Column(name = "completion_date", nullable = false)
    private LocalDate completionDate;

    @Column(name = "notes")
    private String notes;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private OffsetDateTime createdAt;
}
