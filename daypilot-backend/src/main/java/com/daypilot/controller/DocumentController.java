package com.daypilot.controller;

import com.daypilot.entity.Document;
import com.daypilot.entity.DocumentFolder;
import com.daypilot.repository.DocumentFolderRepository;
import com.daypilot.repository.DocumentRepository;
import com.daypilot.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
public class DocumentController {

    private final DocumentFolderRepository folderRepo;
    private final DocumentRepository docRepo;

    // ── Folders ──────────────────────────────────────────────────────────────

    @GetMapping("/folders")
    public List<Map<String, Object>> getFolders() {
        String userId = SecurityUtils.getCurrentUserId();
        return folderRepo.findByUserIdOrderByCreatedAtAsc(userId).stream()
                .map(f -> {
                    Map<String, Object> m = new java.util.HashMap<>();
                    m.put("id", f.getId().toString());
                    m.put("name", f.getName());
                    m.put("icon", f.getIcon());
                    m.put("count", docRepo.countByFolderIdAndUserId(f.getId(), userId));
                    m.put("createdAt", f.getCreatedAt().toString());
                    return m;
                })
                .toList();
    }

    @PostMapping("/folders")
    public DocumentFolder createFolder(@RequestBody Map<String, String> body) {
        String userId = SecurityUtils.getCurrentUserId();
        DocumentFolder folder = DocumentFolder.builder()
                .userId(userId)
                .name(body.get("name"))
                .icon(body.getOrDefault("icon", "📁"))
                .createdAt(OffsetDateTime.now())
                .build();
        return folderRepo.save(folder);
    }

    @DeleteMapping("/folders/{id}")
    public ResponseEntity<Void> deleteFolder(@PathVariable UUID id) {
        String userId = SecurityUtils.getCurrentUserId();
        folderRepo.findByIdAndUserId(id, userId).ifPresent(folderRepo::delete);
        return ResponseEntity.noContent().build();
    }

    // ── Documents ─────────────────────────────────────────────────────────────

    @GetMapping("/folders/{folderId}/files")
    public List<Document> getFiles(@PathVariable UUID folderId) {
        return docRepo.findByFolderIdAndUserIdOrderByCreatedAtDesc(folderId, SecurityUtils.getCurrentUserId());
    }

    @PostMapping("/folders/{folderId}/files")
    public Document saveFile(@PathVariable UUID folderId, @RequestBody Map<String, Object> body) {
        String userId = SecurityUtils.getCurrentUserId();
        Document doc = Document.builder()
                .userId(userId)
                .folderId(folderId)
                .name(body.get("name").toString())
                .filePath(body.get("filePath").toString())
                .fileSize(((Number) body.getOrDefault("fileSize", 0)).longValue())
                .fileType(body.getOrDefault("fileType", "").toString())
                .createdAt(OffsetDateTime.now())
                .build();
        return docRepo.save(doc);
    }

    @DeleteMapping("/files/{id}")
    public ResponseEntity<Void> deleteFile(@PathVariable UUID id) {
        String userId = SecurityUtils.getCurrentUserId();
        docRepo.findByIdAndUserId(id, userId).ifPresent(docRepo::delete);
        return ResponseEntity.noContent().build();
    }
}
