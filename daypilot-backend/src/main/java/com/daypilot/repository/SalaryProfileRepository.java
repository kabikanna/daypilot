package com.daypilot.repository;

import com.daypilot.entity.SalaryProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface SalaryProfileRepository extends JpaRepository<SalaryProfile, UUID> {
    Optional<SalaryProfile> findByUserId(String userId);
    void deleteByUserId(String userId);
}
