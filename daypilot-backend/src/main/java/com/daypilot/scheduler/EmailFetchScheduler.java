package com.daypilot.scheduler;

import com.daypilot.entity.EmailAccount;
import com.daypilot.repository.EmailAccountRepository;
import com.daypilot.service.EmailFetchService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class EmailFetchScheduler {

    private final EmailAccountRepository emailAccountRepository;
    private final EmailFetchService emailFetchService;

    // Runs every hour on the hour
    @Scheduled(cron = "${app.email.fetch-cron:0 0 * * * *}")
    public void fetchAllEmails() {
        List<EmailAccount> activeAccounts = emailAccountRepository.findByIsActiveTrueOrderByLastFetchedAtAsc();
        if (activeAccounts.isEmpty()) return;

        log.info("Starting email fetch for {} accounts", activeAccounts.size());
        for (EmailAccount account : activeAccounts) {
            try {
                emailFetchService.fetchEmailsForAccount(account);
            } catch (Exception e) {
                log.warn("Email fetch failed for {}: {}", account.getEmailAddress(), e.getMessage());
            }
        }
        log.info("Email fetch complete");
    }
}
