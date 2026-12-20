package com.daypilot.repository;

import com.daypilot.entity.BankAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface BankAccountRepository extends JpaRepository<BankAccount, UUID> {
    List<BankAccount> findByUserIdOrderByIsPrimaryDescCreatedAtAsc(String userId);
    void deleteByUserId(String userId);
}
