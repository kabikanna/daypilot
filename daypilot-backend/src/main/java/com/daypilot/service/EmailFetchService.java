package com.daypilot.service;

import com.daypilot.entity.EmailAccount;
import com.daypilot.entity.EmailItem;
import com.daypilot.repository.EmailAccountRepository;
import com.daypilot.repository.EmailItemRepository;
import com.daypilot.util.EncryptionUtils;
import jakarta.mail.*;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMultipart;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.Date;
import java.util.Properties;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailFetchService {

    private final EmailAccountRepository accountRepository;
    private final EmailItemRepository itemRepository;
    private final EncryptionUtils encryptionUtils;
    private final AiInsightService aiInsightService;

    @Value("${app.email.max-emails-per-fetch:50}")
    private int maxEmailsPerFetch;

    @Transactional
    public void fetchEmailsForAccount(EmailAccount account) {
        try {
            String username = encryptionUtils.decrypt(account.getUsernameEncrypted());
            String password = encryptionUtils.decrypt(account.getPasswordEncrypted());

            Properties props = buildImapProperties(account);
            Session session = Session.getInstance(props);

            try (Store store = session.getStore("imaps")) {
                store.connect(account.getImapHost(), username, password);

                try (Folder inbox = store.getFolder("INBOX")) {
                    inbox.open(Folder.READ_ONLY);

                    int messageCount = inbox.getMessageCount();
                    int start = Math.max(1, messageCount - maxEmailsPerFetch + 1);

                    Message[] messages = inbox.getMessages(start, messageCount);
                    FetchProfile fp = new FetchProfile();
                    fp.add(FetchProfile.Item.ENVELOPE);
                    inbox.fetch(messages, fp);

                    int newCount = 0;
                    for (Message message : messages) {
                        try {
                            processMessage(account, message);
                            newCount++;
                        } catch (Exception e) {
                            log.debug("Failed to process message: {}", e.getMessage());
                        }
                    }

                    account.setLastFetchedAt(OffsetDateTime.now());
                    account.setFetchError(null);
                    accountRepository.save(account);
                    log.info("Fetched {} emails for account {}", newCount, account.getEmailAddress());
                }
            }
        } catch (Exception e) {
            log.warn("Failed to fetch emails for {}: {}", account.getEmailAddress(), e.getMessage());
            account.setFetchError(e.getMessage());
            account.setLastFetchedAt(OffsetDateTime.now());
            accountRepository.save(account);
        }
    }

    private void processMessage(EmailAccount account, Message message) throws MessagingException, IOException {
        String messageId = extractMessageId(message);

        // Skip already fetched messages
        if (messageId != null && itemRepository.existsByAccountIdAndMessageId(account.getId(), messageId)) {
            return;
        }

        String subject = message.getSubject();
        String senderEmail = "";
        String senderName = "";

        Address[] froms = message.getFrom();
        if (froms != null && froms.length > 0) {
            if (froms[0] instanceof InternetAddress ia) {
                senderEmail = ia.getAddress();
                senderName = ia.getPersonal() != null ? ia.getPersonal() : senderEmail;
            }
        }

        String preview = extractPreview(message);
        Date sentDate = message.getSentDate();
        OffsetDateTime receivedAt = sentDate != null
                ? sentDate.toInstant().atOffset(ZoneOffset.UTC)
                : OffsetDateTime.now();

        // AI-based classification
        AiInsightService.EmailClassification classification = aiInsightService.classifyEmail(subject, preview);

        EmailItem item = EmailItem.builder()
                .userId(account.getUserId())
                .accountId(account.getId())
                .messageId(messageId)
                .subject(subject != null ? subject : "(No subject)")
                .sender(senderEmail)
                .senderName(senderName)
                .preview(preview)
                .receivedAt(receivedAt)
                .needsAction(classification.needsAction())
                .actionReason(classification.reason())
                .category(classification.category())
                .build();

        itemRepository.save(item);
    }

    private String extractMessageId(Message message) {
        try {
            String[] headers = message.getHeader("Message-ID");
            if (headers != null && headers.length > 0) {
                return headers[0].replaceAll("[<>]", "").trim();
            }
        } catch (MessagingException e) {
            log.debug("Could not extract message ID");
        }
        return null;
    }

    private String extractPreview(Message message) {
        try {
            Object content = message.getContent();
            if (content instanceof String text) {
                return text.substring(0, Math.min(text.length(), 500));
            } else if (content instanceof MimeMultipart multipart) {
                for (int i = 0; i < multipart.getCount(); i++) {
                    BodyPart part = multipart.getBodyPart(i);
                    if (part.getContentType().startsWith("text/plain")) {
                        String text = (String) part.getContent();
                        return text.substring(0, Math.min(text.length(), 500));
                    }
                }
                // Fall back to first part
                for (int i = 0; i < multipart.getCount(); i++) {
                    BodyPart part = multipart.getBodyPart(i);
                    if (part.getContentType().startsWith("text/")) {
                        Object c = part.getContent();
                        if (c instanceof String text) {
                            return text.replaceAll("<[^>]+>", "").substring(0, Math.min(500, text.length()));
                        }
                    }
                }
            }
        } catch (Exception e) {
            log.debug("Could not extract email preview");
        }
        return "";
    }

    private Properties buildImapProperties(EmailAccount account) {
        Properties props = new Properties();

        // Provider-specific defaults
        switch (account.getProvider()) {
            case GMAIL -> {
                props.setProperty("mail.imaps.host", "imap.gmail.com");
                props.setProperty("mail.imaps.port", "993");
                account.setImapHost("imap.gmail.com");
            }
            case OUTLOOK -> {
                props.setProperty("mail.imaps.host", "outlook.office365.com");
                props.setProperty("mail.imaps.port", "993");
                account.setImapHost("outlook.office365.com");
            }
            case YAHOO -> {
                props.setProperty("mail.imaps.host", "imap.mail.yahoo.com");
                props.setProperty("mail.imaps.port", "993");
                account.setImapHost("imap.mail.yahoo.com");
            }
            default -> {
                props.setProperty("mail.imaps.host", account.getImapHost());
                props.setProperty("mail.imaps.port", String.valueOf(account.getImapPort()));
            }
        }

        props.setProperty("mail.store.protocol", "imaps");
        props.setProperty("mail.imaps.ssl.enable", "true");
        props.setProperty("mail.imaps.timeout", "10000");
        props.setProperty("mail.imaps.connectiontimeout", "10000");
        props.setProperty("mail.imaps.ssl.trust", "*");
        return props;
    }
}
