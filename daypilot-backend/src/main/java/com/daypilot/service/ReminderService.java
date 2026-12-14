package com.daypilot.service;

import com.daypilot.dto.request.CreateReminderRequest;
import com.daypilot.dto.response.ReminderResponse;
import com.daypilot.entity.Reminder;
import com.daypilot.exception.ResourceNotFoundException;
import com.daypilot.repository.ReminderRepository;
import com.daypilot.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReminderService {

    private final ReminderRepository reminderRepository;

    public List<ReminderResponse> getAllReminders() {
        String userId = SecurityUtils.getCurrentUserId();
        return reminderRepository.findByUserIdOrderByRemindAtAsc(userId)
                .stream().map(ReminderResponse::from).toList();
    }

    @Transactional
    public ReminderResponse createReminder(CreateReminderRequest request) {
        String userId = SecurityUtils.getCurrentUserId();
        Reminder reminder = Reminder.builder()
                .userId(userId)
                .title(request.title())
                .description(request.description())
                .remindAt(request.remindAt())
                .isRecurring(request.isRecurring() != null ? request.isRecurring() : false)
                .recurrenceRule(request.recurrenceRule())
                .taskId(request.taskId())
                .build();
        return ReminderResponse.from(reminderRepository.save(reminder));
    }

    @Transactional
    public ReminderResponse snoozeReminder(UUID id, int minutes) {
        String userId = SecurityUtils.getCurrentUserId();
        Reminder reminder = reminderRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Reminder not found"));
        reminder.setStatus(Reminder.ReminderStatus.SNOOZED);
        reminder.setSnoozedUntil(OffsetDateTime.now().plusMinutes(minutes));
        return ReminderResponse.from(reminderRepository.save(reminder));
    }

    @Transactional
    public ReminderResponse dismissReminder(UUID id) {
        String userId = SecurityUtils.getCurrentUserId();
        Reminder reminder = reminderRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Reminder not found"));
        reminder.setStatus(Reminder.ReminderStatus.DISMISSED);
        reminder.setDismissedAt(OffsetDateTime.now());
        return ReminderResponse.from(reminderRepository.save(reminder));
    }

    @Transactional
    public ReminderResponse updateReminder(UUID id, Map<String, Object> body) {
        String userId = SecurityUtils.getCurrentUserId();
        Reminder reminder = reminderRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Reminder not found"));
        if (body.get("title") != null) reminder.setTitle((String) body.get("title"));
        if (body.get("remindAt") != null) reminder.setRemindAt(OffsetDateTime.parse((String) body.get("remindAt")));
        reminder.setStatus(Reminder.ReminderStatus.PENDING);
        reminder.setSnoozedUntil(null);
        return ReminderResponse.from(reminderRepository.save(reminder));
    }

    @Transactional
    public void deleteReminder(UUID id) {
        String userId = SecurityUtils.getCurrentUserId();
        if (!reminderRepository.existsByIdAndUserId(id, userId)) {
            throw new ResourceNotFoundException("Reminder not found");
        }
        reminderRepository.deleteById(id);
    }
}
