package com.daypilot.service;

import com.daypilot.dto.request.CreateEventRequest;
import com.daypilot.dto.response.CalendarEventResponse;
import com.daypilot.dto.response.CalendarResponse;
import com.daypilot.entity.CalendarEvent;
import com.daypilot.exception.ResourceNotFoundException;
import com.daypilot.repository.CalendarEventRepository;
import com.daypilot.repository.TaskRepository;
import com.daypilot.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CalendarService {

    private final CalendarEventRepository eventRepository;
    private final TaskRepository taskRepository;

    public CalendarResponse getCalendarData(LocalDate start, LocalDate end) {
        String userId = SecurityUtils.getCurrentUserId();
        OffsetDateTime startDt = start.atStartOfDay().atOffset(ZoneOffset.UTC);
        OffsetDateTime endDt = end.plusDays(1).atStartOfDay().atOffset(ZoneOffset.UTC);

        List<CalendarEventResponse> events = eventRepository
                .findByUserIdAndDateRange(userId, startDt, endDt)
                .stream().map(CalendarEventResponse::from).toList();

        return new CalendarResponse(events);
    }

    @Transactional
    public CalendarEventResponse createEvent(CreateEventRequest request) {
        String userId = SecurityUtils.getCurrentUserId();
        CalendarEvent event = CalendarEvent.builder()
                .userId(userId)
                .title(request.title())
                .description(request.description())
                .startTime(request.startTime())
                .endTime(request.endTime())
                .allDay(request.allDay() != null ? request.allDay() : false)
                .eventType(request.eventType() != null ? request.eventType() : CalendarEvent.EventType.EVENT)
                .color(request.color())
                .location(request.location())
                .build();
        return CalendarEventResponse.from(eventRepository.save(event));
    }

    @Transactional
    public CalendarEventResponse updateEvent(UUID id, CreateEventRequest request) {
        String userId = SecurityUtils.getCurrentUserId();
        CalendarEvent event = eventRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found"));

        if (request.title() != null) event.setTitle(request.title());
        if (request.description() != null) event.setDescription(request.description());
        if (request.startTime() != null) event.setStartTime(request.startTime());
        if (request.endTime() != null) event.setEndTime(request.endTime());
        if (request.allDay() != null) event.setAllDay(request.allDay());
        if (request.color() != null) event.setColor(request.color());
        if (request.location() != null) event.setLocation(request.location());

        return CalendarEventResponse.from(eventRepository.save(event));
    }

    @Transactional
    public void deleteEvent(UUID id) {
        String userId = SecurityUtils.getCurrentUserId();
        if (!eventRepository.existsByIdAndUserId(id, userId)) {
            throw new ResourceNotFoundException("Event not found");
        }
        eventRepository.deleteById(id);
    }
}
