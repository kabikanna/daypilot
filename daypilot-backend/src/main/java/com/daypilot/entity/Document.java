package com.daypilot.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity @Table(name = "documents")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Document {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    @Column(name = "user_id") private String userId;
    @Column(name = "folder_id") private UUID folderId;
    private String name;
    @Column(name = "file_path") private String filePath;
    @Column(name = "file_size") private Long fileSize;
    @Column(name = "file_type") private String fileType;
    @Column(name = "created_at") private OffsetDateTime createdAt;
}
