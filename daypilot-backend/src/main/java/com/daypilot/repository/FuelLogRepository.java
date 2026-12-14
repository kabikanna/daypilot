package com.daypilot.repository;

import com.daypilot.entity.FuelLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface FuelLogRepository extends JpaRepository<FuelLog, UUID> {
    List<FuelLog> findByVehicleIdOrderByLogDateDesc(UUID vehicleId);
    List<FuelLog> findByVehicleIdAndIsFullTankTrueOrderByLogDateDesc(UUID vehicleId);
    Optional<FuelLog> findByIdAndUserId(UUID id, String userId);
    void deleteByUserId(String userId);
}
