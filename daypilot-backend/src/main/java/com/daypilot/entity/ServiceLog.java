package com.daypilot.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "service_logs")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ServiceLog {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "vehicle_id")
    private UUID vehicleId;

    @Column(name = "user_id")
    private String userId;

    @Column(name = "log_date")
    private LocalDate logDate;

    @Column(name = "service_type")
    private String serviceType;

    private BigDecimal cost;

    @Column(name = "odometer_reading")
    private Integer odometerReading;

    private String notes;

    @Column(name = "next_service_date")
    private LocalDate nextServiceDate;

    @Column(name = "next_service_km")
    private Integer nextServiceKm;

    @Column(name = "created_at")
    private OffsetDateTime createdAt;

    @PrePersist
    void prePersist() {
        if (createdAt == null) createdAt = OffsetDateTime.now();
        if (logDate == null) logDate = LocalDate.now();
    }
}
