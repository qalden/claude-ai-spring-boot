import * as Notifications from 'expo-notifications';
import type { Subscription } from 'expo-notifications';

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

      if (typeof reminderId === 'number') {
        navigateToReminder(reminderId);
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
