package pl.piomin.services.api.push;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.messaging.FirebaseMessaging;
import com.google.firebase.messaging.FirebaseMessagingException;
import com.google.firebase.messaging.Message;
import com.google.firebase.messaging.Notification;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;
import pl.piomin.services.api.entity.Device;
import pl.piomin.services.api.entity.Reminder;
import pl.piomin.services.api.repository.DeviceRepository;

import java.io.FileInputStream;
import java.io.IOException;
import java.util.List;

@Service
@ConditionalOnProperty(name = "push.firebase.enabled", havingValue = "true")
public class PushNotificationService {
    private static final Logger LOGGER = LoggerFactory.getLogger(PushNotificationService.class);
    private final FirebaseMessaging messaging;
    private final DeviceRepository deviceRepository;

    public PushNotificationService(
            @Value("${push.firebase.credentials-file}") String credentialsFile,
            DeviceRepository deviceRepository) throws IOException {
        this.deviceRepository = deviceRepository;
        if (credentialsFile == null || credentialsFile.isBlank()) {
            throw new IllegalArgumentException("FIREBASE_CREDENTIALS_FILE environment variable must be set to enable push notifications");
        }
        try (FileInputStream serviceAccount = new FileInputStream(credentialsFile)) {
            FirebaseOptions options = FirebaseOptions.builder()
                .setCredentials(GoogleCredentials.fromStream(serviceAccount))
                .build();
            if (FirebaseApp.getApps().isEmpty()) {
                FirebaseApp.initializeApp(options);
            }
        }
        this.messaging = FirebaseMessaging.getInstance();
    }

    public void sendReminderNotification(Reminder reminder) {
        List<Device> devices = deviceRepository.findByTenantAndOwnerSubject(
            reminder.getTenant(), reminder.getOwnerSubject());

        for (Device device : devices) {
            Message msg = Message.builder()
                .setToken(device.getPushToken())
                .setNotification(Notification.builder()
                    .setTitle(reminder.getTitle())
                    .setBody("Reminder: " + reminder.getTitle())
                    .build())
                .putData("reminderId", String.valueOf(reminder.getId()))
                .putData("type", "REMINDER_DUE")
                .build();

            try {
                String response = messaging.send(msg);
                LOGGER.debug("Sent FCM notification to {}: {}", device.getPushToken(), response);
            } catch (FirebaseMessagingException e) {
                handleSendError(device, e);
            } catch (Exception e) {
                LOGGER.error("Unexpected error sending notification to {}: {}", device.getPushToken(), e.getMessage());
            }
        }
    }

    private void handleSendError(Device device, FirebaseMessagingException e) {
        String errorCode = e.getMessagingErrorCode() != null ? e.getMessagingErrorCode().name() : "UNKNOWN";

        if ("UNREGISTERED".equals(errorCode) || (e.getMessage() != null && e.getMessage().contains("registration token is invalid"))) {
            LOGGER.info("Token unregistered for device {}, deleting device record", device.getId());
            deviceRepository.delete(device);
        } else {
            LOGGER.warn("Failed to send notification to {}: {} - {}", device.getPushToken(), errorCode, e.getMessage());
        }
    }
}
