package com.daypilot.dto.request;

import com.daypilot.entity.Task;

import java.time.LocalDate;

public record UpdateTaskRequest(
        String title,
        String description,
        Task.Priority priority,
        String category,
        LocalDate scheduledDate,
        LocalDate dueDate,
        Boolean carryForward
) {}
