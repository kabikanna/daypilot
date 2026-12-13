package com.daypilot.service;

import com.daypilot.dto.request.CreateHabitRequest;
import com.daypilot.dto.response.HabitResponse;
import com.daypilot.dto.response.HabitStatsResponse;
import com.daypilot.entity.Habit;
import com.daypilot.entity.HabitCompletion;
import com.daypilot.exception.ResourceNotFoundException;
import com.daypilot.repository.HabitCompletionRepository;
import com.daypilot.repository.HabitRepository;
import com.daypilot.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class HabitService {

    private final HabitRepository habitRepository;
    private final HabitCompletionRepository completionRepository;

    public List<HabitResponse> getAllHabits() {
        String userId = SecurityUtils.getCurrentUserId();
        List<Habit> habits = habitRepository.findByUserIdAndIsActiveTrueOrderByCreatedAtAsc(userId);
        LocalDate today = LocalDate.now();
        return habits.stream().map(h -> toResponse(h, today)).toList();
    }

    public HabitResponse getHabit(UUID id) {
        String userId = SecurityUtils.getCurrentUserId();
        Habit habit = habitRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Habit not found"));
        return toResponse(habit, LocalDate.now());
    }

    @Transactional
    public HabitResponse createHabit(CreateHabitRequest request) {
        String userId = SecurityUtils.getCurrentUserId();
        Habit habit = Habit.builder()
                .userId(userId)
                .title(request.title())
                .description(request.description())
                .icon(request.icon())
                .color(request.color())
                .frequencyType(request.frequencyType() != null ? request.frequencyType() : Habit.FrequencyType.DAILY)
                .recurrenceRule(request.recurrenceRule())
                .build();
        return toResponse(habitRepository.save(habit), LocalDate.now());
    }

    @Transactional
    public HabitResponse updateHabit(UUID id, CreateHabitRequest request) {
        String userId = SecurityUtils.getCurrentUserId();
        Habit habit = habitRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Habit not found"));

        if (request.title() != null) habit.setTitle(request.title());
        if (request.description() != null) habit.setDescription(request.description());
        if (request.icon() != null) habit.setIcon(request.icon());
        if (request.color() != null) habit.setColor(request.color());
        if (request.frequencyType() != null) habit.setFrequencyType(request.frequencyType());
        if (request.recurrenceRule() != null) habit.setRecurrenceRule(request.recurrenceRule());

        return toResponse(habitRepository.save(habit), LocalDate.now());
    }

    @Transactional
    public HabitResponse toggleComplete(UUID id, LocalDate date) {
        String userId = SecurityUtils.getCurrentUserId();
        Habit habit = habitRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Habit not found"));

        boolean alreadyCompleted = completionRepository.existsByHabitIdAndCompletionDate(id, date);

        if (alreadyCompleted) {
            HabitCompletion completion = completionRepository.findByHabitIdAndCompletionDate(id, date).get();
            completionRepository.delete(completion);
        } else {
            HabitCompletion completion = HabitCompletion.builder()
                    .habitId(id)
                    .userId(userId)
                    .completionDate(date)
                    .build();
            completionRepository.save(completion);
        }

        return toResponse(habit, date);
    }

    @Transactional
    public HabitResponse pauseHabit(UUID id) {
        String userId = SecurityUtils.getCurrentUserId();
        Habit habit = habitRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Habit not found"));
        habit.setIsPaused(true);
        return toResponse(habitRepository.save(habit), LocalDate.now());
    }

    @Transactional
    public HabitResponse resumeHabit(UUID id) {
        String userId = SecurityUtils.getCurrentUserId();
        Habit habit = habitRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Habit not found"));
        habit.setIsPaused(false);
        return toResponse(habitRepository.save(habit), LocalDate.now());
    }

    @Transactional
    public void deleteHabit(UUID id) {
        String userId = SecurityUtils.getCurrentUserId();
        if (!habitRepository.existsByIdAndUserId(id, userId)) {
            throw new ResourceNotFoundException("Habit not found");
        }
        habitRepository.deleteById(id);
    }

    public HabitStatsResponse getHabitStats(UUID id) {
        String userId = SecurityUtils.getCurrentUserId();
        Habit habit = habitRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Habit not found"));

        List<LocalDate> completionDates = completionRepository.findCompletionDatesByHabitId(id);
        long totalCompletions = completionDates.size();
        int currentStreak = calculateCurrentStreak(completionDates);
        int longestStreak = calculateLongestStreak(completionDates);

        return new HabitStatsResponse(id, habit.getTitle(), totalCompletions, currentStreak, longestStreak, completionDates);
    }

    private int calculateCurrentStreak(List<LocalDate> sortedDatesDesc) {
        if (sortedDatesDesc.isEmpty()) return 0;

        LocalDate today = LocalDate.now();
        LocalDate check = sortedDatesDesc.get(0).equals(today) ? today : today.minusDays(1);

        int streak = 0;
        for (LocalDate date : sortedDatesDesc) {
            if (date.equals(check)) {
                streak++;
                check = check.minusDays(1);
            } else if (date.isBefore(check)) {
                break;
            }
        }
        return streak;
    }

    private int calculateLongestStreak(List<LocalDate> sortedDatesDesc) {
        if (sortedDatesDesc.isEmpty()) return 0;

        List<LocalDate> ascending = sortedDatesDesc.reversed();
        int longest = 1;
        int current = 1;

        for (int i = 1; i < ascending.size(); i++) {
            if (ascending.get(i).equals(ascending.get(i - 1).plusDays(1))) {
                current++;
                longest = Math.max(longest, current);
            } else {
                current = 1;
            }
        }
        return longest;
    }

    private HabitResponse toResponse(Habit habit, LocalDate date) {
        boolean completedToday = completionRepository.existsByHabitIdAndCompletionDate(habit.getId(), date);
        boolean scheduledToday = isScheduledForDay(habit, date);
        List<LocalDate> recentDates = completionRepository.findCompletionDatesByHabitId(habit.getId());
        int streak = calculateCurrentStreak(recentDates);

        return new HabitResponse(
                habit.getId(), habit.getTitle(), habit.getDescription(),
                habit.getIcon(), habit.getColor(), habit.getFrequencyType(),
                habit.getRecurrenceRule(), habit.getIsActive(), habit.getIsPaused(),
                completedToday, scheduledToday, streak, habit.getCreatedAt()
        );
    }

    private boolean isScheduledForDay(Habit habit, LocalDate date) {
        if (Boolean.TRUE.equals(habit.getIsPaused())) return false;
        return switch (habit.getFrequencyType()) {
            case DAILY -> true;
            case WEEKDAYS -> {
                DayOfWeek dow = date.getDayOfWeek();
                yield dow != DayOfWeek.SATURDAY && dow != DayOfWeek.SUNDAY;
            }
            case WEEKENDS -> {
                DayOfWeek dow = date.getDayOfWeek();
                yield dow == DayOfWeek.SATURDAY || dow == DayOfWeek.SUNDAY;
            }
            case CUSTOM, WEEKLY -> {
                if (habit.getRecurrenceRule() == null) yield false;
                Object daysObj = habit.getRecurrenceRule().get("days");
                if (daysObj instanceof List<?> days) {
                    yield days.contains(date.getDayOfWeek().getValue());
                }
                yield true;
            }
        };
    }
}
