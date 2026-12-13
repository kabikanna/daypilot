package com.daypilot.service;

import com.daypilot.entity.FoodLog;
import com.daypilot.entity.HealthLog;
import com.daypilot.repository.FoodLogRepository;
import com.daypilot.repository.HealthLogRepository;
import com.daypilot.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class HealthService {

    private final HealthLogRepository healthLogRepo;
    private final FoodLogRepository foodLogRepo;

    public HealthLog getOrCreateLog(LocalDate date) {
        String userId = SecurityUtils.getCurrentUserId();
        return healthLogRepo.findByUserIdAndDate(userId, date).orElseGet(() -> {
            HealthLog log = HealthLog.builder()
                    .userId(userId).date(date)
                    .createdAt(OffsetDateTime.now()).updatedAt(OffsetDateTime.now())
                    .build();
            return healthLogRepo.save(log);
        });
    }

    @Transactional
    public HealthLog updateLog(LocalDate date, Map<String, Object> updates) {
        HealthLog log = getOrCreateLog(date);
        if (updates.containsKey("steps")) log.setSteps(((Number) updates.get("steps")).intValue());
        if (updates.containsKey("caloriesBurned")) log.setCaloriesBurned(((Number) updates.get("caloriesBurned")).intValue());
        if (updates.containsKey("waterMl")) log.setWaterMl(((Number) updates.get("waterMl")).intValue());
        if (updates.containsKey("weightKg")) log.setWeightKg(new BigDecimal(updates.get("weightKg").toString()));
        log.setUpdatedAt(OffsetDateTime.now());
        return healthLogRepo.save(log);
    }

    public List<HealthLog> getWeekLogs() {
        String userId = SecurityUtils.getCurrentUserId();
        LocalDate today = LocalDate.now();
        return healthLogRepo.findByUserIdAndDateBetweenOrderByDateDesc(userId, today.minusDays(6), today);
    }

    public FoodLog addFood(LocalDate date, String foodName, int calories, BigDecimal protein,
                           BigDecimal carbs, BigDecimal fat, BigDecimal quantity, String unit, String mealType) {
        String userId = SecurityUtils.getCurrentUserId();
        FoodLog food = FoodLog.builder()
                .userId(userId).date(date).foodName(foodName)
                .calories(calories).proteinG(protein).carbsG(carbs).fatG(fat)
                .quantity(quantity).unit(unit).mealType(mealType)
                .createdAt(OffsetDateTime.now())
                .build();
        return foodLogRepo.save(food);
    }

    public List<FoodLog> getFoodLogs(LocalDate date) {
        return foodLogRepo.findByUserIdAndDateOrderByCreatedAtAsc(SecurityUtils.getCurrentUserId(), date);
    }

    public void deleteFood(UUID id) {
        String userId = SecurityUtils.getCurrentUserId();
        foodLogRepo.findByIdAndUserId(id, userId).ifPresent(foodLogRepo::delete);
    }

    public Map<String, Object> getSuggestion(LocalDate date) {
        HealthLog log = getOrCreateLog(date);
        List<FoodLog> foods = getFoodLogs(date);
        int caloriesIn = foods.stream().mapToInt(FoodLog::getCalories).sum();
        int caloriesOut = log.getCaloriesBurned() + (log.getSteps() / 20); // ~20 steps per calorie
        int net = caloriesIn - caloriesOut;
        int goal = 2000;

        String suggestion;
        String status;
        if (caloriesIn == 0) {
            suggestion = "You haven't logged any food today. Start tracking your meals!";
            status = "neutral";
        } else if (net < goal - 500) {
            suggestion = "You're in a 500+ calorie deficit. Consider eating a balanced meal with protein and complex carbs.";
            status = "warning";
        } else if (net > goal + 300) {
            suggestion = "You've exceeded your calorie goal. Try a light dinner and a 20-minute walk.";
            status = "over";
        } else {
            suggestion = "You're on track today! Keep hydrated and maintain your activity level.";
            status = "good";
        }

        return Map.of(
                "caloriesIn", caloriesIn,
                "caloriesOut", caloriesOut,
                "net", net,
                "goal", goal,
                "suggestion", suggestion,
                "status", status,
                "water", log.getWaterMl(),
                "steps", log.getSteps()
        );
    }
}
