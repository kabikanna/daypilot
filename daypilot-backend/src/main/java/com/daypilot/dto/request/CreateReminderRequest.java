package com.daypilot.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.OffsetDateTime;
import java.util.UUID;

public record CreateReminderRequest(
        @NotBlank(message = "Title is required") String title,
        String description,
        @NotNull(message = "Remind at time is required") OffsetDateTime remindAt,
        Boolean isRecurring,
        String recurrenceRule,
        UUID taskId
) {}
