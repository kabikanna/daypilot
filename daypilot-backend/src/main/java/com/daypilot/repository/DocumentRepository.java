package com.daypilot.repository;

import com.daypilot.entity.Document;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface DocumentRepository extends JpaRepository<Document, UUID> {
    List<Document> findByFolderIdAndUserIdOrderByCreatedAtDesc(UUID folderId, String userId);
    Optional<Document> findByIdAndUserId(UUID id, String userId);
    void deleteByUserId(String userId);
    int countByFolderIdAndUserId(UUID folderId, String userId);
}
