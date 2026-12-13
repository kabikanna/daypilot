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
    @Column(name = "user_id") private String userId;
    private LocalDate date;
    @Builder.Default private int steps = 0;
    @Builder.Default @Column(name = "calories_burned") private int caloriesBurned = 0;
    @Builder.Default @Column(name = "water_ml") private int waterMl = 0;
    @Column(name = "weight_kg") private BigDecimal weightKg;
    @Column(name = "created_at") private OffsetDateTime createdAt;
    @Column(name = "updated_at") private OffsetDateTime updatedAt;
}
