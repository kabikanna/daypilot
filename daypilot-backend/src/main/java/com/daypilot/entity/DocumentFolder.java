package com.daypilot.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity @Table(name = "document_folders")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class DocumentFolder {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    @Column(name = "user_id") private String userId;
    private String name;
    @Builder.Default private String icon = "📁";
    @Column(name = "created_at") private OffsetDateTime createdAt;
}
