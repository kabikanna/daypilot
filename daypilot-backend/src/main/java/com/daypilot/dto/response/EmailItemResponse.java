package com.daypilot.dto.response;

import com.daypilot.entity.EmailItem;

import java.time.OffsetDateTime;
import java.util.UUID;

public record EmailItemResponse(
        UUID id,
        UUID accountId,
        String subject,
        String sender,
        String senderName,
        String preview,
        OffsetDateTime receivedAt,
        Boolean isRead,
        Boolean needsAction,
        String actionReason,
        EmailItem.EmailCategory category,
        Boolean taskCreated,
        UUID taskId
) {
    public static EmailItemResponse from(EmailItem e) {
        return new EmailItemResponse(
                e.getId(), e.getAccountId(), e.getSubject(),
                e.getSender(), e.getSenderName(), e.getPreview(),
                e.getReceivedAt(), e.getIsRead(), e.getNeedsAction(),
                e.getActionReason(), e.getCategory(), e.getTaskCreated(), e.getTaskId()
        );
    }
}
