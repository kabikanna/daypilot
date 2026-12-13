package com.daypilot.dto.response;

import com.daypilot.entity.Task;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

public record TaskResponse(
        UUID id,
        String title,
        String description,
        Task.Priority priority,
        String category,
        LocalDate scheduledDate,
        LocalDate dueDate,
        Task.TaskStatus status,
        Boolean carryForward,
        boolean overdue,
        OffsetDateTime completedAt,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {
    public static TaskResponse from(Task task) {
        return new TaskResponse(
                task.getId(), task.getTitle(), task.getDescription(),
                task.getPriority(), task.getCategory(), task.getScheduledDate(),
                task.getDueDate(), task.getStatus(), task.getCarryForward(),
                task.isOverdue(), task.getCompletedAt(),
                task.getCreatedAt(), task.getUpdatedAt()
        );
    }
}
