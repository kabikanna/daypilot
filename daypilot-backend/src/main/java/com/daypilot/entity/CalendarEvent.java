package com.daypilot.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "calendar_events", indexes = {
    @Index(name = "idx_calendar_events_user_id", columnList = "user_id"),
    @Index(name = "idx_calendar_events_start", columnList = "start_time")
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CalendarEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private String userId;

    @Column(name = "title", nullable = false)
    private String title;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "start_time", nullable = false)
    private OffsetDateTime startTime;

    @Column(name = "end_time")
    private OffsetDateTime endTime;

    @Column(name = "all_day")
    @Builder.Default
    private Boolean allDay = false;

    @Column(name = "event_type")
    @Enumerated(EnumType.STRING)
    @Builder.Default
    private EventType eventType = EventType.EVENT;

    @Column(name = "color")
    private String color;

    @Column(name = "location")
    private String location;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private OffsetDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private OffsetDateTime updatedAt;

    public enum EventType {
        EVENT, EXAM, DEADLINE, REMINDER
    }
}
