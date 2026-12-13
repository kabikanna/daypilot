package com.daypilot.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity @Table(name = "health_logs")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class HealthLog {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    private String userId;
    private LocalDate date;
    @Builder.Default private int steps = 0;
    @Builder.Default private int caloriesBurned = 0;
    @Builder.Default private int waterMl = 0;
    private BigDecimal weightKg;
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;
}
