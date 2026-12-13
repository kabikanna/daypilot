package com.daypilot.service;

import com.daypilot.dto.request.CreateNoteRequest;
import com.daypilot.dto.request.UpdateNoteRequest;
import com.daypilot.dto.response.NoteResponse;
import com.daypilot.entity.Note;
import com.daypilot.repository.NoteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class NoteService {

    private final NoteRepository noteRepository;

    public List<NoteResponse> getNotes(String userId) {
        return noteRepository.findByUserIdOrderByPinnedDescUpdatedAtDesc(userId)
                .stream().map(NoteResponse::from).toList();
    }

    public NoteResponse createNote(String userId, CreateNoteRequest req) {
        Note note = Note.builder()
                .userId(userId)
                .title(req.title())
                .content(req.content())
                .color(req.color())
                .pinned(req.pinned() != null && req.pinned())
                .tag(req.tag())
                .build();
        return NoteResponse.from(noteRepository.save(note));
    }

    public NoteResponse updateNote(String userId, UUID id, UpdateNoteRequest req) {
        Note note = noteRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new RuntimeException("Note not found"));
        if (req.title() != null) note.setTitle(req.title());
        if (req.content() != null) note.setContent(req.content());
        if (req.color() != null) note.setColor(req.color());
        if (req.pinned() != null) note.setPinned(req.pinned());
        if (req.tag() != null) note.setTag(req.tag());
        return NoteResponse.from(noteRepository.save(note));
    }

    public void deleteNote(String userId, UUID id) {
        Note note = noteRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new RuntimeException("Note not found"));
        noteRepository.delete(note);
    }
}
