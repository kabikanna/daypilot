package com.daypilot.repository;

import com.daypilot.entity.TaskItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TaskItemRepository extends JpaRepository<TaskItem, UUID> {
    List<TaskItem> findByTaskIdOrderByPositionAsc(UUID taskId);
    Optional<TaskItem> findByIdAndUserId(UUID id, String userId);
    void deleteByTaskId(UUID taskId);
    int countByTaskId(UUID taskId);
}
