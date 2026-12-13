package com.daypilot.dto.response;

import com.daypilot.entity.UserProfile;

import java.time.OffsetDateTime;

public record ProfileResponse(
        String id,
        String email,
        String fullName,
        String avatarUrl,
        String timezone,
        String theme,
        OffsetDateTime createdAt
) {
    public static ProfileResponse from(UserProfile p) {
        return new ProfileResponse(
                p.getId(), p.getEmail(), p.getFullName(),
                p.getAvatarUrl(), p.getTimezone(), p.getTheme(), p.getCreatedAt()
        );
    }
}
