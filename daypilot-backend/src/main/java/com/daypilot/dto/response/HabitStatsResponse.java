package com.daypilot.dto.response;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record HabitStatsResponse(
        UUID habitId,
        String title,
        long totalCompletions,
        int currentStreak,
        int longestStreak,
        List<LocalDate> completionDates
) {}
