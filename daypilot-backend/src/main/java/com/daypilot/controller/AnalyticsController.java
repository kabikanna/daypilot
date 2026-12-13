package com.daypilot.controller;

import com.daypilot.dto.response.AnalyticsResponse;
import com.daypilot.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/daily")
    public AnalyticsResponse getDaily() {
        return analyticsService.getWeeklyAnalytics();
    }

    @GetMapping("/weekly")
    public AnalyticsResponse getWeekly() {
        return analyticsService.getWeeklyAnalytics();
    }

    @GetMapping("/monthly")
    public AnalyticsResponse getMonthly() {
        return analyticsService.getMonthlyAnalytics();
    }
}
