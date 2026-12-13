package com.daypilot.dto.response;

import com.daypilot.entity.Note;

import java.time.OffsetDateTime;
import java.util.UUID;

public record NoteResponse(
        UUID id,
        String title,
        String content,
        String color,
        boolean pinned,
        String tag,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {
    public static NoteResponse from(Note n) {
        return new NoteResponse(n.getId(), n.getTitle(), n.getContent(),
                n.getColor(), n.isPinned(), n.getTag(), n.getCreatedAt(), n.getUpdatedAt());
    }
}
