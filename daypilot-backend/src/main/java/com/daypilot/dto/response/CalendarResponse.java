package com.daypilot.dto.response;

import java.util.List;

public record CalendarResponse(
        List<CalendarEventResponse> events
) {}
