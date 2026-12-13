package com.daypilot.controller;

import com.daypilot.dto.request.CreateEventRequest;
import com.daypilot.dto.response.CalendarEventResponse;
import com.daypilot.dto.response.CalendarResponse;
import com.daypilot.service.CalendarService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.UUID;

@RestController
@RequestMapping("/api/calendar")
@RequiredArgsConstructor
public class CalendarController {

    private final CalendarService calendarService;

    @GetMapping
    public CalendarResponse getCalendar(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return calendarService.getCalendarData(start, end);
    }

    @PostMapping("/events")
    @ResponseStatus(HttpStatus.CREATED)
    public CalendarEventResponse createEvent(@RequestBody @Valid CreateEventRequest request) {
        return calendarService.createEvent(request);
    }

    @PutMapping("/events/{id}")
    public CalendarEventResponse updateEvent(@PathVariable UUID id,
                                             @RequestBody @Valid CreateEventRequest request) {
        return calendarService.updateEvent(id, request);
    }

    @DeleteMapping("/events/{id}")
    public ResponseEntity<Void> deleteEvent(@PathVariable UUID id) {
        calendarService.deleteEvent(id);
        return ResponseEntity.noContent().build();
    }
}
