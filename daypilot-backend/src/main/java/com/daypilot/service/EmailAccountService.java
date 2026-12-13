package com.daypilot.service;

import com.daypilot.dto.request.CreateEmailAccountRequest;
import com.daypilot.dto.response.EmailAccountResponse;
import com.daypilot.dto.response.EmailItemResponse;
import com.daypilot.entity.EmailAccount;
import com.daypilot.entity.EmailItem;
import com.daypilot.entity.Task;
import com.daypilot.exception.ResourceNotFoundException;
import com.daypilot.repository.EmailAccountRepository;
import com.daypilot.repository.EmailItemRepository;
import com.daypilot.repository.TaskRepository;
import com.daypilot.util.EncryptionUtils;
import com.daypilot.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
@Slf4j
public class EmailAccountService {

    private final EmailAccountRepository accountRepository;
    private final EmailItemRepository itemRepository;
    private final TaskRepository taskRepository;
    private final EncryptionUtils encryptionUtils;

    public List<EmailAccountResponse> getAccounts() {
        String userId = SecurityUtils.getCurrentUserId();
        return accountRepository.findByUserIdOrderByCreatedAtAsc(userId)
                .stream().map(EmailAccountResponse::from).toList();
    }

    @Transactional
    public EmailAccountResponse addAccount(CreateEmailAccountRequest request) {
        String userId = SecurityUtils.getCurrentUserId();

        if (accountRepository.existsByUserIdAndEmailAddress(userId, request.emailAddress())) {
            throw new IllegalArgumentException("Email account already added");
        }

        EmailAccount account = EmailAccount.builder()
                .userId(userId)
                .displayName(request.displayName() != null ? request.displayName() : request.emailAddress())
                .emailAddress(request.emailAddress())
                .provider(resolveProvider(request))
                .imapHost(request.imapHost())
                .imapPort(request.imapPort() != null ? request.imapPort() : 993)
                .imapSsl(request.imapSsl() != null ? request.imapSsl() : true)
                .usernameEncrypted(encryptionUtils.encrypt(request.username()))
                .passwordEncrypted(encryptionUtils.encrypt(request.password()))
                .build();

        return EmailAccountResponse.from(accountRepository.save(account));
    }

    @Transactional
    public void deleteAccount(UUID id) {
        String userId = SecurityUtils.getCurrentUserId();
        if (!accountRepository.existsByIdAndUserId(id, userId)) {
            throw new ResourceNotFoundException("Email account not found");
        }
        accountRepository.deleteById(id);
    }

    @Transactional
    public EmailAccountResponse toggleAccount(UUID id) {
        String userId = SecurityUtils.getCurrentUserId();
        EmailAccount account = accountRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Email account not found"));
        account.setIsActive(!account.getIsActive());
        return EmailAccountResponse.from(accountRepository.save(account));
    }

    public List<EmailItemResponse> getActionableEmails() {
        String userId = SecurityUtils.getCurrentUserId();
        return itemRepository.findActionableItems(userId)
                .stream().map(EmailItemResponse::from).toList();
    }

    public List<EmailItemResponse> getAllEmails(int page) {
        String userId = SecurityUtils.getCurrentUserId();
        return itemRepository.findByUserIdAndIsArchivedFalseOrderByReceivedAtDesc(
                        userId, PageRequest.of(page, 20))
                .stream().map(EmailItemResponse::from).toList();
    }

    public List<EmailItemResponse> getEmailsByAccount(UUID accountId) {
        String userId = SecurityUtils.getCurrentUserId();
        return itemRepository.findByUserIdAndAccountIdOrderByReceivedAtDesc(userId, accountId)
                .stream().map(EmailItemResponse::from).toList();
    }

    @Transactional
    public void archiveEmailItem(UUID id) {
        String userId = SecurityUtils.getCurrentUserId();
        EmailItem item = itemRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Email not found"));
        item.setIsArchived(true);
        itemRepository.save(item);
    }

    @Transactional
    public Task createTaskFromEmail(UUID emailId) {
        String userId = SecurityUtils.getCurrentUserId();
        EmailItem item = itemRepository.findByIdAndUserId(emailId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Email not found"));

        Task task = Task.builder()
                .userId(userId)
                .title("Reply: " + item.getSubject())
                .description("From: " + item.getSender() + "\n\n" + item.getPreview())
                .priority(Task.Priority.MEDIUM)
                .category("Email")
                .scheduledDate(LocalDate.now())
                .source("email")
                .sourceRef(item.getMessageId())
                .build();

        Task saved = taskRepository.save(task);
        item.setTaskCreated(true);
        item.setTaskId(saved.getId());
        itemRepository.save(item);

        return saved;
    }

    public long countActionableEmails() {
        String userId = SecurityUtils.getCurrentUserId();
        return itemRepository.countActionableItems(userId);
    }

    private EmailAccount.EmailProvider resolveProvider(CreateEmailAccountRequest req) {
        if (req.provider() != null) return req.provider();
        String email = req.emailAddress().toLowerCase();
        if (email.endsWith("@gmail.com")) return EmailAccount.EmailProvider.GMAIL;
        if (email.endsWith("@outlook.com") || email.endsWith("@hotmail.com")) return EmailAccount.EmailProvider.OUTLOOK;
        if (email.endsWith("@yahoo.com")) return EmailAccount.EmailProvider.YAHOO;
        return EmailAccount.EmailProvider.IMAP;
    }
}
