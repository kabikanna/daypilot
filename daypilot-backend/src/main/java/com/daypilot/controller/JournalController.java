package com.daypilot.controller;

import com.daypilot.entity.JournalEntry;
import com.daypilot.repository.JournalEntryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/journal")
@RequiredArgsConstructor
public class JournalController {

    private final JournalEntryRepository journalRepo;

    @GetMapping("/today")
    public ResponseEntity<JournalEntry> getToday(Authentication auth) {
        return journalRepo.findByUserIdAndEntryDate(auth.getName(), LocalDate.now())
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.noContent().build());
    }

    @GetMapping("/month")
    public List<JournalEntry> getMonth(
            @RequestParam int year,
            @RequestParam int month,
            Authentication auth) {
        LocalDate from = LocalDate.of(year, month, 1);
        LocalDate to = from.withDayOfMonth(from.lengthOfMonth());
        return journalRepo.findByUserIdAndEntryDateBetweenOrderByEntryDateDesc(auth.getName(), from, to);
    }

    @PostMapping
    public JournalEntry upsert(@RequestBody Map<String, Object> body, Authentication auth) {
        LocalDate date = body.get("date") != null
                ? LocalDate.parse((String) body.get("date"))
                : LocalDate.now();
        int mood = ((Number) body.get("mood")).intValue();
        String content = (String) body.get("content");

        Optional<JournalEntry> existing = journalRepo.findByUserIdAndEntryDate(auth.getName(), date);
        if (existing.isPresent()) {
            JournalEntry e = existing.get();
            e.setMood(mood);
            e.setContent(content);
            return journalRepo.save(e);
        }
        return journalRepo.save(JournalEntry.builder()
                .userId(auth.getName())
                .entryDate(date)
                .mood(mood)
                .content(content)
                .build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable java.util.UUID id, Authentication auth) {
        journalRepo.findById(id).ifPresent(e -> {
            if (e.getUserId().equals(auth.getName())) journalRepo.delete(e);
        });
        return ResponseEntity.noContent().build();
    }
}
