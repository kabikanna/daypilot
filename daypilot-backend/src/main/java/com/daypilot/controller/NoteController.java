package com.daypilot.controller;

import com.daypilot.dto.request.CreateNoteRequest;
import com.daypilot.dto.request.UpdateNoteRequest;
import com.daypilot.dto.response.NoteResponse;
import com.daypilot.security.DayPilotUserPrincipal;
import com.daypilot.service.NoteService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/notes")
@RequiredArgsConstructor
public class NoteController {

    private final NoteService noteService;

    @GetMapping
    public List<NoteResponse> getNotes(@AuthenticationPrincipal DayPilotUserPrincipal principal) {
        return noteService.getNotes(principal.getUserId());
    }

    @PostMapping
    public NoteResponse createNote(@AuthenticationPrincipal DayPilotUserPrincipal principal,
                                   @RequestBody CreateNoteRequest request) {
        return noteService.createNote(principal.getUserId(), request);
    }

    @PutMapping("/{id}")
    public NoteResponse updateNote(@AuthenticationPrincipal DayPilotUserPrincipal principal,
                                   @PathVariable UUID id,
                                   @RequestBody UpdateNoteRequest request) {
        return noteService.updateNote(principal.getUserId(), id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteNote(@AuthenticationPrincipal DayPilotUserPrincipal principal,
                                           @PathVariable UUID id) {
        noteService.deleteNote(principal.getUserId(), id);
        return ResponseEntity.noContent().build();
    }
}
