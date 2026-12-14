package com.daypilot.repository;

import com.daypilot.entity.JournalEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface JournalEntryRepository extends JpaRepository<JournalEntry, UUID> {
    Optional<JournalEntry> findByUserIdAndEntryDate(String userId, LocalDate entryDate);
    List<JournalEntry> findByUserIdAndEntryDateBetweenOrderByEntryDateDesc(String userId, LocalDate from, LocalDate to);
    void deleteByUserId(String userId);
}
