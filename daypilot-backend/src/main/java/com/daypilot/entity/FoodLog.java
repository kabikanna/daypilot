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
    @Column(name = "user_id") private String userId;
    private LocalDate date;
    @Column(name = "food_name") private String foodName;
    @Builder.Default private int calories = 0;
    @Builder.Default @Column(name = "protein_g") private BigDecimal proteinG = BigDecimal.ZERO;
    @Builder.Default @Column(name = "carbs_g")   private BigDecimal carbsG   = BigDecimal.ZERO;
    @Builder.Default @Column(name = "fat_g")     private BigDecimal fatG     = BigDecimal.ZERO;
    @Builder.Default private BigDecimal quantity = BigDecimal.ONE;
    @Builder.Default private String unit = "serving";
    @Builder.Default @Column(name = "meal_type") private String mealType = "snack";
    @Column(name = "created_at") private OffsetDateTime createdAt;
}
