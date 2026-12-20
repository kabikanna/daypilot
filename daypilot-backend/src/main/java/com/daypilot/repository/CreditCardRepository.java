package com.daypilot.repository;

import com.daypilot.entity.CreditCard;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface CreditCardRepository extends JpaRepository<CreditCard, UUID> {
    List<CreditCard> findByUserIdOrderByCreatedAtAsc(String userId);
    void deleteByUserId(String userId);
}
