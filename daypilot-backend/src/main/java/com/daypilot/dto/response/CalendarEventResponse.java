package com.daypilot.dto.response;

import com.daypilot.entity.CalendarEvent;

import java.time.OffsetDateTime;
import java.util.UUID;

public record CalendarEventResponse(
        UUID id,
        String title,
        String description,
        OffsetDateTime startTime,
        OffsetDateTime endTime,
        Boolean allDay,
        CalendarEvent.EventType eventType,
        String color,
        String location,
        OffsetDateTime createdAt
) {
    public static CalendarEventResponse from(CalendarEvent e) {
        return new CalendarEventResponse(
                e.getId(), e.getTitle(), e.getDescription(),
                e.getStartTime(), e.getEndTime(), e.getAllDay(),
                e.getEventType(), e.getColor(), e.getLocation(), e.getCreatedAt()
        );
    }
}
