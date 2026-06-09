package pl.piomin.services.api.push;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import pl.piomin.services.api.entity.Reminder;
import pl.piomin.services.api.entity.ReminderStatus;
import pl.piomin.services.api.repository.ReminderRepository;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;

@Component
public class ReminderScheduler {
    private static final Logger LOGGER = LoggerFactory.getLogger(ReminderScheduler.class);
    private final ReminderRepository reminderRepository;
    private final PushNotificationService pushService;

    public ReminderScheduler(ReminderRepository reminderRepository,
                              ObjectProvider<PushNotificationService> pushServiceProvider) {
        this.reminderRepository = reminderRepository;
        this.pushService = pushServiceProvider.getIfAvailable();
    }

    @Scheduled(fixedDelay = 60_000)
    @Transactional(readOnly = true)
    public void fireOverdueReminders() {
        if (pushService == null) {
            return;
        }

        LocalDateTime now = LocalDateTime.now(ZoneId.systemDefault());
        LocalDateTime oneMinuteAgo = now.minusMinutes(1);

        try {
            List<Reminder> dueReminders = reminderRepository.findByStatusAndRemindAtBetween(
                ReminderStatus.PENDING, oneMinuteAgo, now);

            LOGGER.debug("Found {} due reminders to notify", dueReminders.size());
            for (Reminder reminder : dueReminders) {
                pushService.sendReminderNotification(reminder);
            }
        } catch (Exception e) {
            LOGGER.error("Error firing overdue reminders: {}", e.getMessage(), e);
        }
    }
}
