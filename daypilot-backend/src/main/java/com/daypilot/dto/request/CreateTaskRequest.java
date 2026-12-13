package com.daypilot.dto.request;

import com.daypilot.entity.Task;
import jakarta.validation.constraints.NotBlank;

import java.time.LocalDate;

public record CreateTaskRequest(
        @NotBlank(message = "Title is required") String title,
        String description,
        Task.Priority priority,
        String category,
        LocalDate scheduledDate,
        LocalDate dueDate,
        Boolean carryForward
) {}
