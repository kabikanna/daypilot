package com.daypilot.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "email_accounts", indexes = {
    @Index(name = "idx_email_accounts_user_id", columnList = "user_id")
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class EmailAccount {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private String userId;

    @Column(name = "display_name")
    private String displayName;

    @Column(name = "email_address", nullable = false)
    private String emailAddress;

    @Column(name = "provider")
    @Enumerated(EnumType.STRING)
    @Builder.Default
    private EmailProvider provider = EmailProvider.IMAP;

    // IMAP config (stored encrypted)
    @Column(name = "imap_host")
    private String imapHost;

    @Column(name = "imap_port")
    @Builder.Default
    private Integer imapPort = 993;

    @Column(name = "imap_ssl")
    @Builder.Default
    private Boolean imapSsl = true;

    @Column(name = "username_encrypted")
    private String usernameEncrypted;

    @Column(name = "password_encrypted")
    private String passwordEncrypted;

    @Column(name = "is_active")
    @Builder.Default
    private Boolean isActive = true;

    @Column(name = "last_fetched_at")
    private OffsetDateTime lastFetchedAt;

    @Column(name = "last_uid")
    @Builder.Default
    private Long lastUid = 0L;

    @Column(name = "fetch_error")
    private String fetchError;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private OffsetDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private OffsetDateTime updatedAt;

    public enum EmailProvider {
        GMAIL, OUTLOOK, YAHOO, IMAP
    }
}
