package com.daypilot.repository;

import com.daypilot.entity.ServiceLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ServiceLogRepository extends JpaRepository<ServiceLog, UUID> {
    List<ServiceLog> findByVehicleIdOrderByLogDateDesc(UUID vehicleId);
    Optional<ServiceLog> findByIdAndUserId(UUID id, String userId);
    void deleteByUserId(String userId);
}
