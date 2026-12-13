package com.daypilot.scheduler;

import com.daypilot.entity.NotificationLog;
import com.daypilot.entity.PushSubscription;
import com.daypilot.entity.Reminder;
import com.daypilot.repository.NotificationLogRepository;
import com.daypilot.repository.PushSubscriptionRepository;
import com.daypilot.repository.ReminderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class ReminderScheduler {

    private final ReminderRepository reminderRepository;
    private final PushSubscriptionRepository pushSubscriptionRepository;
    private final NotificationLogRepository notificationLogRepository;

    @Scheduled(fixedDelay = 60000) // every minute
    @Transactional
    public void processReminders() {
        List<Reminder> dueReminders = reminderRepository.findDueReminders(OffsetDateTime.now());
        if (dueReminders.isEmpty()) return;

        for (Reminder reminder : dueReminders) {
            processReminder(reminder);
        }
    }

    private void processReminder(Reminder reminder) {
        String idempotencyKey = "reminder:" + reminder.getId() + ":" +
                reminder.getRemindAt().toEpochSecond();

        // Idempotency check - prevent duplicate notifications
        if (notificationLogRepository.existsByIdempotencyKey(idempotencyKey)) {
            reminder.setStatus(Reminder.ReminderStatus.SENT);
            reminderRepository.save(reminder);
            return;
        }

        List<PushSubscription> subscriptions = pushSubscriptionRepository
                .findByUserIdAndIsActiveTrue(reminder.getUserId());

        boolean sent = false;
        for (PushSubscription sub : subscriptions) {
            try {
                sendPushNotification(sub, reminder.getTitle(),
                        reminder.getDescription() != null ? reminder.getDescription() : "Reminder");
                sent = true;
            } catch (Exception e) {
                log.debug("Push notification failed for subscription {}: {}", sub.getId(), e.getMessage());
            }
        }

        // Log notification
        NotificationLog log = NotificationLog.builder()
                .userId(reminder.getUserId())
                .reminderId(reminder.getId())
                .idempotencyKey(idempotencyKey)
                .title(reminder.getTitle())
                .body(reminder.getDescription())
                .status(sent ? NotificationLog.NotificationStatus.SENT : NotificationLog.NotificationStatus.SKIPPED)
                .build();
        notificationLogRepository.save(log);

        // Update reminder status
        if (!Boolean.TRUE.equals(reminder.getIsRecurring())) {
            reminder.setStatus(Reminder.ReminderStatus.SENT);
        }
        reminderRepository.save(reminder);
    }

    private void sendPushNotification(PushSubscription subscription, String title, String body) {
        // Push notification via Web Push API
        // Implementation requires VAPID keys configured in environment
        // Uses nl.martijndwars:web-push library
        log.debug("Would send push notification to endpoint: {}", subscription.getEndpoint().substring(0, 30) + "...");
    }
}
