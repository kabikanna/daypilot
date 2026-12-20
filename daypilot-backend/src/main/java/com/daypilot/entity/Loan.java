package com.daypilot.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "loans")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Loan {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "user_id")            private String userId;
    @Column(name = "loan_type")          private String loanType;
    @Column(name = "lender_name")        private String lenderName;
    @Column(name = "principal_amount")   private BigDecimal principalAmount;
    @Column(name = "outstanding_balance") private BigDecimal outstandingBalance;
    @Column(name = "interest_rate")      private BigDecimal interestRate;
    @Column(name = "emi_amount")         private BigDecimal emiAmount;
    @Column(name = "emi_day")            private Integer emiDay;
    @Column(name = "start_date")         private LocalDate startDate;
    @Column(name = "end_date")           private LocalDate endDate;
    @Column(name = "created_at")         private OffsetDateTime createdAt;
    @Column(name = "updated_at")         private OffsetDateTime updatedAt;

    @PrePersist void prePersist() { createdAt = OffsetDateTime.now(); updatedAt = OffsetDateTime.now(); }
    @PreUpdate  void preUpdate()  { updatedAt = OffsetDateTime.now(); }
}
