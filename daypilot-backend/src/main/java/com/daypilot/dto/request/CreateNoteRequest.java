package com.daypilot.dto.request;

import jakarta.validation.constraints.NotBlank;

public record CreateNoteRequest(
        @NotBlank String title,
        String content,
        String color,
        Boolean pinned,
        String tag
) {}
