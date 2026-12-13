package com.daypilot.repository;

import com.daypilot.entity.EmailItem;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface EmailItemRepository extends JpaRepository<EmailItem, UUID> {

    Optional<EmailItem> findByIdAndUserId(UUID id, String userId);

    boolean existsByAccountIdAndMessageId(UUID accountId, String messageId);

    Page<EmailItem> findByUserIdAndIsArchivedFalseOrderByReceivedAtDesc(String userId, Pageable pageable);

    @Query("""
        SELECT e FROM EmailItem e
        WHERE e.userId = :userId
          AND e.needsAction = true
          AND e.isArchived = false
        ORDER BY e.receivedAt DESC
        """)
    List<EmailItem> findActionableItems(@Param("userId") String userId);

    @Query("""
        SELECT COUNT(e) FROM EmailItem e
        WHERE e.userId = :userId
          AND e.needsAction = true
          AND e.isArchived = false
          AND e.taskCreated = false
        """)
    long countActionableItems(@Param("userId") String userId);

    List<EmailItem> findByUserIdAndAccountIdOrderByReceivedAtDesc(String userId, UUID accountId);
    void deleteByUserId(String userId);
}
