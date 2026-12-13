package com.daypilot.dto.request;

import com.daypilot.entity.Habit;
import jakarta.validation.constraints.NotBlank;

import java.util.Map;

public record CreateHabitRequest(
        @NotBlank(message = "Title is required") String title,
        String description,
        String icon,
        String color,
        Habit.FrequencyType frequencyType,
        Map<String, Object> recurrenceRule
) {}
