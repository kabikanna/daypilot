package com.daypilot.service;

import com.daypilot.entity.EmailItem;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
@Slf4j
public class AiInsightService {

    private final Optional<ChatClient> chatClient;

    @Value("${app.ai.enabled:false}")
    private boolean aiEnabled;

    public AiInsightService(Optional<ChatClient.Builder> builder) {
        this.chatClient = builder.map(b -> b.build());
    }

    public EmailClassification classifyEmail(String subject, String preview) {
        if (!aiEnabled || chatClient.isEmpty()) {
            return ruleBasedClassification(subject, preview);
        }

        try {
            String prompt = """
                Classify this email. Reply with JSON only, no explanation.
                Subject: %s
                Preview: %s

                Response format: {"needsAction": boolean, "reason": "short reason or null", "category": "ACTION_REQUIRED|NEWSLETTER|INVOICE|MEETING|NOTIFICATION|INBOX|OTHER"}
                """.formatted(subject, preview != null ? preview.substring(0, Math.min(200, preview.length())) : "");

            String response = chatClient.get().prompt()
                    .user(prompt)
                    .call()
                    .content();

            return parseAiResponse(response);
        } catch (Exception e) {
            log.debug("AI classification failed, using rule-based: {}", e.getMessage());
            return ruleBasedClassification(subject, preview);
        }
    }

    private EmailClassification ruleBasedClassification(String subject, String preview) {
        if (subject == null) return new EmailClassification(false, null, EmailItem.EmailCategory.INBOX);

        String s = subject.toLowerCase();
        String p = preview != null ? preview.toLowerCase() : "";
        String combined = s + " " + p;

        // Newsletter/marketing detection
        if (combined.contains("unsubscribe") || combined.contains("newsletter") ||
                combined.contains("weekly digest") || combined.contains("promotional") ||
                s.startsWith("[") || combined.contains("opt-out")) {
            return new EmailClassification(false, null, EmailItem.EmailCategory.NEWSLETTER);
        }

        // Invoice/payment
        if (s.contains("invoice") || s.contains("receipt") || s.contains("payment") ||
                s.contains("order confirmation") || s.contains("billing")) {
            return new EmailClassification(true, "Invoice or payment requires review", EmailItem.EmailCategory.INVOICE);
        }

        // Meeting
        if (s.contains("meeting") || s.contains("calendar invite") || s.contains("zoom") ||
                s.contains("teams invite") || s.contains("scheduled")) {
            return new EmailClassification(true, "Meeting invitation", EmailItem.EmailCategory.MEETING);
        }

        // Action keywords
        if (s.contains("action required") || s.contains("urgent") || s.contains("deadline") ||
                s.contains("please review") || s.contains("approval needed") ||
                combined.contains("by end of day") || combined.contains("asap")) {
            return new EmailClassification(true, "Requires action based on content", EmailItem.EmailCategory.ACTION_REQUIRED);
        }

        // Notifications (usually no action needed)
        if (s.contains("notification") || s.contains("alert") || s.contains("automated") ||
                combined.contains("do not reply") || combined.contains("no-reply")) {
            return new EmailClassification(false, null, EmailItem.EmailCategory.NOTIFICATION);
        }

        // Replies generally need attention
        if (s.startsWith("re:") || s.startsWith("fw:") || s.startsWith("fwd:")) {
            return new EmailClassification(true, "Reply or forwarded email", EmailItem.EmailCategory.INBOX);
        }

        return new EmailClassification(false, null, EmailItem.EmailCategory.INBOX);
    }

    private EmailClassification parseAiResponse(String response) {
        try {
            // Simple JSON parsing without additional libraries
            boolean needsAction = response.contains("\"needsAction\":true");
            String reason = null;
            EmailItem.EmailCategory category = EmailItem.EmailCategory.INBOX;

            if (response.contains("ACTION_REQUIRED")) category = EmailItem.EmailCategory.ACTION_REQUIRED;
            else if (response.contains("NEWSLETTER")) category = EmailItem.EmailCategory.NEWSLETTER;
            else if (response.contains("INVOICE")) category = EmailItem.EmailCategory.INVOICE;
            else if (response.contains("MEETING")) category = EmailItem.EmailCategory.MEETING;
            else if (response.contains("NOTIFICATION")) category = EmailItem.EmailCategory.NOTIFICATION;

            int reasonStart = response.indexOf("\"reason\":\"");
            if (reasonStart != -1) {
                int start = reasonStart + 10;
                int end = response.indexOf("\"", start);
                if (end != -1) reason = response.substring(start, end);
            }

            return new EmailClassification(needsAction, reason, category);
        } catch (Exception e) {
            return new EmailClassification(false, null, EmailItem.EmailCategory.INBOX);
        }
    }

    public record EmailClassification(
            boolean needsAction,
            String reason,
            EmailItem.EmailCategory category
    ) {}
}
