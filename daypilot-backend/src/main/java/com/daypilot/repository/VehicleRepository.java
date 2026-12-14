package com.daypilot.repository;

import com.daypilot.entity.Vehicle;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface VehicleRepository extends JpaRepository<Vehicle, UUID> {
    List<Vehicle> findByUserIdOrderByCreatedAtAsc(String userId);
    Optional<Vehicle> findByIdAndUserId(UUID id, String userId);
    void deleteByUserId(String userId);
}
