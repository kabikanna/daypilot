package com.daypilot.dto.request;

public record UpdateNoteRequest(
        String title,
        String content,
        String color,
        Boolean pinned,
        String tag
) {}
