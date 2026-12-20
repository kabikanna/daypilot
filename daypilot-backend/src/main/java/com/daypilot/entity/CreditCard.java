package com.daypilot.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "credit_cards")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class CreditCard {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "user_id")      private String userId;
    @Column(name = "bank_name")    private String bankName;
    @Column(name = "card_name")    private String cardName;
    @Column(name = "last_four_digits") private String lastFourDigits;
    @Column(name = "credit_limit") private BigDecimal creditLimit;
    @Column(name = "current_balance") private BigDecimal currentBalance;
    @Column(name = "statement_day") private Integer statementDay;
    @Column(name = "due_day")      private Integer dueDay;
    @Column(name = "minimum_due")  private BigDecimal minimumDue;
    @Column(name = "created_at")   private OffsetDateTime createdAt;
    @Column(name = "updated_at")   private OffsetDateTime updatedAt;

    @PrePersist void prePersist() { createdAt = OffsetDateTime.now(); updatedAt = OffsetDateTime.now(); }
    @PreUpdate  void preUpdate()  { updatedAt = OffsetDateTime.now(); }
}
