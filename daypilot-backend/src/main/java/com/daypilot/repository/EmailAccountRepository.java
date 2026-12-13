package com.daypilot.repository;

import com.daypilot.entity.EmailAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface EmailAccountRepository extends JpaRepository<EmailAccount, UUID> {

    List<EmailAccount> findByUserIdOrderByCreatedAtAsc(String userId);

    List<EmailAccount> findByIsActiveTrueOrderByLastFetchedAtAsc();

    Optional<EmailAccount> findByIdAndUserId(UUID id, String userId);

    boolean existsByIdAndUserId(UUID id, String userId);

    boolean existsByUserIdAndEmailAddress(String userId, String emailAddress);
    void deleteByUserId(String userId);
}
