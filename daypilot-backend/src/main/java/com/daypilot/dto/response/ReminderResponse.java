package com.daypilot.dto.response;

import com.daypilot.entity.Reminder;

import java.time.OffsetDateTime;
import java.util.UUID;

public record ReminderResponse(
        UUID id,
        String title,
        String description,
        OffsetDateTime remindAt,
        Reminder.ReminderStatus status,
        Boolean isRecurring,
        String recurrenceRule,
        UUID taskId,
        OffsetDateTime snoozedUntil,
        OffsetDateTime createdAt
) {
    public static ReminderResponse from(Reminder r) {
        return new ReminderResponse(
                r.getId(), r.getTitle(), r.getDescription(),
                r.getRemindAt(), r.getStatus(), r.getIsRecurring(),
                r.getRecurrenceRule(), r.getTaskId(), r.getSnoozedUntil(), r.getCreatedAt()
        );
    }
}
