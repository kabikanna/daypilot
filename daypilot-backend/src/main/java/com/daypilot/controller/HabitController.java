package com.daypilot.controller;

import com.daypilot.dto.request.CreateHabitRequest;
import com.daypilot.dto.response.HabitResponse;
import com.daypilot.dto.response.HabitStatsResponse;
import com.daypilot.service.HabitService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/habits")
@RequiredArgsConstructor
public class HabitController {

    private final HabitService habitService;

    @GetMapping
    public List<HabitResponse> getAllHabits() {
        return habitService.getAllHabits();
    }

    @GetMapping("/{id}")
    public HabitResponse getHabit(@PathVariable UUID id) {
        return habitService.getHabit(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public HabitResponse createHabit(@RequestBody @Valid CreateHabitRequest request) {
        return habitService.createHabit(request);
    }

    @PutMapping("/{id}")
    public HabitResponse updateHabit(@PathVariable UUID id,
                                     @RequestBody @Valid CreateHabitRequest request) {
        return habitService.updateHabit(id, request);
    }

    @PostMapping("/{id}/complete")
    public HabitResponse toggleComplete(@PathVariable UUID id,
                                        @RequestBody(required = false) Map<String, String> body) {
        LocalDate date = body != null && body.containsKey("date")
                ? LocalDate.parse(body.get("date"))
                : LocalDate.now();
        return habitService.toggleComplete(id, date);
    }

    @PatchMapping("/{id}/pause")
    public HabitResponse pauseHabit(@PathVariable UUID id) {
        return habitService.pauseHabit(id);
    }

    @PatchMapping("/{id}/resume")
    public HabitResponse resumeHabit(@PathVariable UUID id) {
        return habitService.resumeHabit(id);
    }

    @GetMapping("/{id}/stats")
    public HabitStatsResponse getHabitStats(@PathVariable UUID id) {
        return habitService.getHabitStats(id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteHabit(@PathVariable UUID id) {
        habitService.deleteHabit(id);
        return ResponseEntity.noContent().build();
    }
}
