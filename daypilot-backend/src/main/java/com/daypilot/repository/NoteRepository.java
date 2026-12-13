package com.daypilot.repository;

import com.daypilot.entity.Note;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface NoteRepository extends JpaRepository<Note, UUID> {
    List<Note> findByUserIdOrderByPinnedDescUpdatedAtDesc(String userId);
    Optional<Note> findByIdAndUserId(UUID id, String userId);
    List<Note> findByUserIdAndTagOrderByUpdatedAtDesc(String userId, String tag);
    void deleteByUserId(String userId);
}
