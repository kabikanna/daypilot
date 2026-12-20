package com.daypilot.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "finance_transactions")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class FinanceTransaction {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "user_id")          private String userId;
    private String type;
    private String category;
    private BigDecimal amount;
    @Column(name = "transaction_date") private LocalDate transactionDate;
    private String description;
    @Column(name = "payment_method")   private String paymentMethod;
    @Column(name = "bank_account_id")  private UUID bankAccountId;
    @Column(name = "credit_card_id")   private UUID creditCardId;
    @Column(name = "created_at")       private OffsetDateTime createdAt;

    @PrePersist void prePersist() { if (createdAt == null) createdAt = OffsetDateTime.now(); }
}
