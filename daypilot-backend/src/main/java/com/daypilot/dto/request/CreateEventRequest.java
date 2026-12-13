package com.daypilot.dto.request;

import com.daypilot.entity.CalendarEvent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.OffsetDateTime;

public record CreateEventRequest(
        @NotBlank String title,
        String description,
        @NotNull OffsetDateTime startTime,
        OffsetDateTime endTime,
        Boolean allDay,
        CalendarEvent.EventType eventType,
        String color,
        String location
) {}
