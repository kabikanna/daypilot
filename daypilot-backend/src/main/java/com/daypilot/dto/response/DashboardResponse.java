package com.daypilot.dto.response;

import java.util.List;

public record DashboardResponse(
        String greeting,
        String formattedDate,
        long totalTasksToday,
        long completedTasksToday,
        double completionPercentage,
        List<TaskResponse> pendingTasks,
        List<TaskResponse> overdueTasks,
        List<HabitResponse> habitsToday,
        long actionableEmailCount
) {}
