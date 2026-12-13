package com.daypilot.dto.response;

import java.time.LocalDate;
import java.util.List;

public record AnalyticsResponse(
        long completedTasks,
        long pendingTasks,
        long overdueTasks,
        List<DayData> dailyData
) {
    public record DayData(LocalDate date, long completed) {}
}
