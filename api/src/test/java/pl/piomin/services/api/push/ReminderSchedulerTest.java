package pl.piomin.services.api.push;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.beans.factory.ObjectProvider;
import pl.piomin.services.api.entity.Person;
import pl.piomin.services.api.entity.Reminder;
import pl.piomin.services.api.entity.ReminderStatus;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.repository.ReminderRepository;

import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReminderSchedulerTest {
    @Mock private ReminderRepository reminderRepository;
    @Mock private PushNotificationService pushService;
    private ReminderScheduler scheduler;

    @BeforeEach
    void setUp() {
        ObjectProvider<PushNotificationService> provider = mock(ObjectProvider.class);
        when(provider.getIfAvailable()).thenReturn(pushService);
        scheduler = new ReminderScheduler(reminderRepository, provider);
    }

    @Test
    void fireOverdueReminders_sendsPushForEachDueReminder() {
        Tenant tenant = mock(Tenant.class);
        Person person = mock(Person.class);

        Reminder reminder1 = new Reminder(tenant, "user1", "Test Reminder 1", LocalDateTime.now(), person);
        Reminder reminder2 = new Reminder(tenant, "user1", "Test Reminder 2", LocalDateTime.now(), person);

        when(reminderRepository.findByStatusAndRemindAtBetween(
                eq(ReminderStatus.PENDING), any(LocalDateTime.class), any(LocalDateTime.class)))
            .thenReturn(List.of(reminder1, reminder2));

        scheduler.fireOverdueReminders();

        verify(pushService).sendReminderNotification(reminder1);
        verify(pushService).sendReminderNotification(reminder2);
    }

    @Test
    void fireOverdueReminders_skipsWhenPushDisabled() {
        ObjectProvider<PushNotificationService> provider = mock(ObjectProvider.class);
        when(provider.getIfAvailable()).thenReturn(null);
        ReminderScheduler schedulerWithoutPush = new ReminderScheduler(reminderRepository, provider);
        schedulerWithoutPush.fireOverdueReminders();
        // Should not throw, should return early
    }
}
