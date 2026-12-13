package com.daypilot.dto.request;

public record UpdateProfileRequest(
        String fullName,
        String timezone,
        String theme,
        String avatarUrl
) {}
