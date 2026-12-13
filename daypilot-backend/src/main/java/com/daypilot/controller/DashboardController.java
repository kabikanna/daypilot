package com.daypilot.controller;

import com.daypilot.dto.response.DashboardResponse;
import com.daypilot.dto.response.HabitResponse;
import com.daypilot.dto.response.TaskResponse;
import com.daypilot.service.EmailAccountService;
import com.daypilot.service.HabitService;
import com.daypilot.service.TaskService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final TaskService taskService;
    private final HabitService habitService;
    private final EmailAccountService emailAccountService;

    @GetMapping
    public DashboardResponse getDashboard() {
        List<TaskResponse> pendingTasks = taskService.getPendingTasksForToday();
        List<TaskResponse> overdueTasks = taskService.getOverdueTasks();
        List<HabitResponse> habitsToday = habitService.getAllHabits()
                .stream().filter(HabitResponse::scheduledToday).toList();

        long completed = taskService.getCompletedTasks().stream()
                .filter(t -> t.completedAt() != null &&
                        t.completedAt().toLocalDate().equals(LocalDate.now()))
                .count();

        long total = pendingTasks.size() + completed;
        double completionPct = total > 0 ? (double) completed / total * 100 : 0;

        long actionableEmails = 0;
        try {
            actionableEmails = emailAccountService.countActionableEmails();
        } catch (Exception ignored) {}

        return new DashboardResponse(
                buildGreeting(),
                LocalDate.now().format(DateTimeFormatter.ofPattern("EEEE, MMMM d, yyyy")),
                total,
                completed,
                Math.round(completionPct * 10.0) / 10.0,
                pendingTasks,
                overdueTasks,
                habitsToday,
                actionableEmails
        );
    }

    private String buildGreeting() {
        int hour = LocalTime.now().getHour();
        if (hour < 12) return "Good morning";
        if (hour < 17) return "Good afternoon";
        return "Good evening";
    }
}
