package com.daypilot.service;

import com.daypilot.dto.response.AnalyticsResponse;
import com.daypilot.entity.Task;
import com.daypilot.repository.HabitCompletionRepository;
import com.daypilot.repository.HabitRepository;
import com.daypilot.repository.TaskRepository;
import com.daypilot.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AnalyticsService {

    private final TaskRepository taskRepository;
    private final HabitRepository habitRepository;
    private final HabitCompletionRepository completionRepository;

    public AnalyticsResponse getDailyAnalytics(LocalDate date) {
        String userId = SecurityUtils.getCurrentUserId();

        long completed = taskRepository.countCompletedOnDate(userId, date);
        long pending = taskRepository.countByUserIdAndStatus(userId, Task.TaskStatus.PENDING);
        long overdue = taskRepository.countOverdueForUser(userId, LocalDate.now());

        List<AnalyticsResponse.DayData> days = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate d = date.minusDays(i);
            long c = taskRepository.countCompletedOnDate(userId, d);
            days.add(new AnalyticsResponse.DayData(d, c));
        }

        return new AnalyticsResponse(completed, pending, overdue, days);
    }

    public AnalyticsResponse getWeeklyAnalytics() {
        return getDailyAnalytics(LocalDate.now());
    }

    public AnalyticsResponse getMonthlyAnalytics() {
        String userId = SecurityUtils.getCurrentUserId();
        LocalDate today = LocalDate.now();
        LocalDate monthStart = today.withDayOfMonth(1);

        long completed = taskRepository.countByUserIdAndStatus(userId, Task.TaskStatus.COMPLETED);
        long pending = taskRepository.countByUserIdAndStatus(userId, Task.TaskStatus.PENDING);
        long overdue = taskRepository.countOverdueForUser(userId, today);

        List<AnalyticsResponse.DayData> days = new ArrayList<>();
        for (int i = 0; i < 30; i++) {
            LocalDate d = monthStart.plusDays(i);
            if (d.isAfter(today)) break;
            long c = taskRepository.countCompletedOnDate(userId, d);
            days.add(new AnalyticsResponse.DayData(d, c));
        }

        return new AnalyticsResponse(completed, pending, overdue, days);
    }
}
