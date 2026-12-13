package com.daypilot.dto.response;

import com.daypilot.entity.TaskItem;

import java.util.UUID;

public record TaskItemResponse(UUID id, String title, boolean completed, int position) {
    public static TaskItemResponse from(TaskItem item) {
        return new TaskItemResponse(item.getId(), item.getTitle(), item.isCompleted(), item.getPosition());
    }
}
