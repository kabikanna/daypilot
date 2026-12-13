package com.daypilot.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "email_items", indexes = {
    @Index(name = "idx_email_items_user_id", columnList = "user_id"),
    @Index(name = "idx_email_items_account_id", columnList = "account_id"),
    @Index(name = "idx_email_items_needs_action", columnList = "needs_action"),
    @Index(name = "idx_email_items_message_id", columnList = "message_id")
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class EmailItem {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private String userId;

    @Column(name = "account_id", nullable = false)
    private UUID accountId;

    @Column(name = "message_id")
    private String messageId;

    @Column(name = "subject")
    private String subject;

    @Column(name = "sender")
    private String sender;

    @Column(name = "sender_name")
    private String senderName;

    @Column(name = "preview", columnDefinition = "TEXT")
    private String preview;

    @Column(name = "received_at")
    private OffsetDateTime receivedAt;

    @Column(name = "is_read")
    @Builder.Default
    private Boolean isRead = false;

    @Column(name = "needs_action")
    @Builder.Default
    private Boolean needsAction = false;

    @Column(name = "action_reason")
    private String actionReason;

    @Column(name = "category")
    @Enumerated(EnumType.STRING)
    @Builder.Default
    private EmailCategory category = EmailCategory.INBOX;

    @Column(name = "is_archived")
    @Builder.Default
    private Boolean isArchived = false;

    @Column(name = "task_created")
    @Builder.Default
    private Boolean taskCreated = false;

    @Column(name = "task_id")
    private UUID taskId;

    @CreationTimestamp
    @Column(name = "fetched_at", updatable = false)
    private OffsetDateTime fetchedAt;

    public enum EmailCategory {
        INBOX, NEWSLETTER, NOTIFICATION, ACTION_REQUIRED, MEETING, INVOICE, OTHER
    }
}
