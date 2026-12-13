package com.daypilot.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity @Table(name = "food_logs")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class FoodLog {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    private String userId;
    private LocalDate date;
    private String foodName;
    @Builder.Default private int calories = 0;
    @Builder.Default private BigDecimal proteinG = BigDecimal.ZERO;
    @Builder.Default private BigDecimal carbsG = BigDecimal.ZERO;
    @Builder.Default private BigDecimal fatG = BigDecimal.ZERO;
    @Builder.Default private BigDecimal quantity = BigDecimal.ONE;
    @Builder.Default private String unit = "serving";
    @Builder.Default private String mealType = "snack";
    private OffsetDateTime createdAt;
}
