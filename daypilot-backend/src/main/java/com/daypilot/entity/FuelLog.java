package com.daypilot.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "fuel_logs")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class FuelLog {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "vehicle_id")
    private UUID vehicleId;

    @Column(name = "user_id")
    private String userId;

    @Column(name = "log_date")
    private LocalDate logDate;

    private BigDecimal liters;

    @Column(name = "total_cost")
    private BigDecimal totalCost;

    @Column(name = "odometer_reading")
    private Integer odometerReading;

    @Column(name = "is_full_tank")
    private Boolean isFullTank;

    private String notes;

    @Column(name = "created_at")
    private OffsetDateTime createdAt;

    @PrePersist
    void prePersist() {
        if (createdAt == null) createdAt = OffsetDateTime.now();
        if (logDate == null) logDate = LocalDate.now();
        if (isFullTank == null) isFullTank = true;
    }
}
