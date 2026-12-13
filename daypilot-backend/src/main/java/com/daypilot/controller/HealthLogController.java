package com.daypilot.controller;

import com.daypilot.entity.FoodLog;
import com.daypilot.entity.HealthLog;
import com.daypilot.service.HealthService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/health-log")
@RequiredArgsConstructor
public class HealthLogController {

    private final HealthService healthService;

    @GetMapping
    public HealthLog getToday() {
        return healthService.getOrCreateLog(LocalDate.now());
    }

    @GetMapping("/{date}")
    public HealthLog getByDate(@PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return healthService.getOrCreateLog(date);
    }

    @PatchMapping("/{date}")
    public HealthLog update(@PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
                            @RequestBody Map<String, Object> updates) {
        return healthService.updateLog(date, updates);
    }

    @GetMapping("/week")
    public List<HealthLog> getWeek() {
        return healthService.getWeekLogs();
    }

    @GetMapping("/suggestion")
    public Map<String, Object> getSuggestion() {
        return healthService.getSuggestion(LocalDate.now());
    }

    @GetMapping("/food")
    public List<FoodLog> getFoods(@RequestParam(required = false)
                                  @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return healthService.getFoodLogs(date != null ? date : LocalDate.now());
    }

    @PostMapping("/food")
    public FoodLog addFood(@RequestBody Map<String, Object> body) {
        LocalDate date = body.containsKey("date")
                ? LocalDate.parse(body.get("date").toString())
                : LocalDate.now();
        return healthService.addFood(
                date,
                body.get("foodName").toString(),
                ((Number) body.get("calories")).intValue(),
                new BigDecimal(body.getOrDefault("proteinG", "0").toString()),
                new BigDecimal(body.getOrDefault("carbsG", "0").toString()),
                new BigDecimal(body.getOrDefault("fatG", "0").toString()),
                new BigDecimal(body.getOrDefault("quantity", "1").toString()),
                body.getOrDefault("unit", "serving").toString(),
                body.getOrDefault("mealType", "snack").toString()
        );
    }

    @DeleteMapping("/food/{id}")
    public ResponseEntity<Void> deleteFood(@PathVariable UUID id) {
        healthService.deleteFood(id);
        return ResponseEntity.noContent().build();
    }
}
