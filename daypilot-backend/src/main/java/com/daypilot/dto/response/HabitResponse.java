package com.daypilot.dto.response;

import com.daypilot.entity.Habit;

import java.time.OffsetDateTime;
import java.util.Map;
import java.util.UUID;

public record HabitResponse(
        UUID id,
        String title,
        String description,
        String icon,
        String color,
        Habit.FrequencyType frequencyType,
        Map<String, Object> recurrenceRule,
        Boolean isActive,
        Boolean isPaused,
        boolean completedToday,
        boolean scheduledToday,
        int currentStreak,
        OffsetDateTime createdAt
) {}
