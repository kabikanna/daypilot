package com.daypilot.repository;

import com.daypilot.entity.Loan;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface LoanRepository extends JpaRepository<Loan, UUID> {
    List<Loan> findByUserIdOrderByCreatedAtAsc(String userId);
    void deleteByUserId(String userId);
}
