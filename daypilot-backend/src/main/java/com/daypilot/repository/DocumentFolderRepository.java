package com.daypilot.repository;

import com.daypilot.entity.DocumentFolder;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface DocumentFolderRepository extends JpaRepository<DocumentFolder, UUID> {
    List<DocumentFolder> findByUserIdOrderByCreatedAtAsc(String userId);
    Optional<DocumentFolder> findByIdAndUserId(UUID id, String userId);
    void deleteByUserId(String userId);
}
