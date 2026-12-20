package com.daypilot.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "salary_profiles")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class SalaryProfile {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "user_id")           private String userId;
    @Column(name = "employer_name")     private String employerName;
    @Column(name = "gross_salary")      private BigDecimal grossSalary;
    @Column(name = "basic_salary")      private BigDecimal basicSalary;
    private BigDecimal hra;
    private BigDecimal da;
    @Column(name = "special_allowance") private BigDecimal specialAllowance;
    @Column(name = "pf_deduction")      private BigDecimal pfDeduction;
    @Column(name = "income_tax_tds")    private BigDecimal incomeTaxTds;
    @Column(name = "professional_tax")  private BigDecimal professionalTax;
    @Column(name = "other_deductions")  private BigDecimal otherDeductions;
    @Column(name = "net_salary")        private BigDecimal netSalary;
    @Column(name = "credit_day")        private Integer creditDay;
    @Column(name = "updated_at")        private OffsetDateTime updatedAt;

    @PrePersist @PreUpdate void touch() { updatedAt = OffsetDateTime.now(); }
}
