package com.daypilot.dto.response;

import com.daypilot.entity.EmailAccount;

import java.time.OffsetDateTime;
import java.util.UUID;

public record EmailAccountResponse(
        UUID id,
        String displayName,
        String emailAddress,
        EmailAccount.EmailProvider provider,
        Boolean isActive,
        OffsetDateTime lastFetchedAt,
        String fetchError,
        OffsetDateTime createdAt
) {
    public static EmailAccountResponse from(EmailAccount a) {
        return new EmailAccountResponse(
                a.getId(), a.getDisplayName(), a.getEmailAddress(),
                a.getProvider(), a.getIsActive(), a.getLastFetchedAt(),
                a.getFetchError(), a.getCreatedAt()
        );
    }
}
