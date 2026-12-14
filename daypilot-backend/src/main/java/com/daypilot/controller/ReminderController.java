package com.daypilot.controller;

import com.daypilot.dto.request.CreateReminderRequest;
import com.daypilot.dto.request.PushSubscriptionRequest;
import com.daypilot.dto.response.ReminderResponse;
import com.daypilot.service.ReminderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/reminders")
@RequiredArgsConstructor
public class ReminderController {

    private final ReminderService reminderService;

    @GetMapping
    public List<ReminderResponse> getAllReminders() {
        return reminderService.getAllReminders();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReminderResponse createReminder(@RequestBody @Valid CreateReminderRequest request) {
        return reminderService.createReminder(request);
    }

    @PutMapping("/{id}")
    public ReminderResponse updateReminder(@PathVariable UUID id, @RequestBody Map<String, Object> body) {
        return reminderService.updateReminder(id, body);
    }

    @PatchMapping("/{id}/snooze")
    public ReminderResponse snoozeReminder(@PathVariable UUID id,
                                           @RequestBody Map<String, Integer> body) {
        int minutes = body.getOrDefault("minutes", 10);
        return reminderService.snoozeReminder(id, minutes);
    }

    @PatchMapping("/{id}/dismiss")
    public ReminderResponse dismissReminder(@PathVariable UUID id) {
        return reminderService.dismissReminder(id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteReminder(@PathVariable UUID id) {
        reminderService.deleteReminder(id);
        return ResponseEntity.noContent().build();
    }
}
