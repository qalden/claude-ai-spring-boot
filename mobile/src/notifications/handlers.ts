import * as Notifications from 'expo-notifications';
import type { Subscription } from 'expo-notifications';

/**
 * Validates a reminderId to prevent injection attacks through notification data.
 *
 * Security validation ensures:
 * - Value is a number (prevents type confusion attacks)
 * - Value is a positive integer (prevents negative numbers, decimals)
 * - Value is within reasonable range (prevents memory exhaustion, alignment with 32-bit int)
 * - No strings, objects, or other injection patterns
 *
 * @param reminderId The raw reminderId from notification data
 * @returns True if reminderId passes all validation checks
 */
function isValidReminderId(reminderId: unknown): reminderId is number {
  return (
    typeof reminderId === 'number' &&
    Number.isInteger(reminderId) &&
    reminderId > 0 &&
    reminderId < 2147483647 // 32-bit int max
  );
}

export function registerNotificationHandlers(
  navigateToReminder: (id: number) => void
): () => void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });

  const subscription: Subscription = Notifications.addNotificationResponseReceivedListener(
    (response) => {
      const data = response.notification.request.content.data;
      const reminderId = data ? (data.reminderId as unknown) : undefined;

      if (isValidReminderId(reminderId)) {
        navigateToReminder(reminderId);
      } else if (reminderId !== undefined) {
        console.warn(
          '[Notifications] Rejected invalid reminderId from notification data:',
          { reminderId, type: typeof reminderId }
        );
      }
    }
  );

  return () => {
    subscription.remove();
    console.warn(
      '[Notifications] Handler cleanup: subscription removed, Expo does not support unsetting handler'
    );
  };
}
