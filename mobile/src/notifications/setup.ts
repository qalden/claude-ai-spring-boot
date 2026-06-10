import * as Notifications from 'expo-notifications';
import { createNotificationChannels } from './channels';

export async function requestNotificationPermissions(): Promise<boolean> {
  await createNotificationChannels();

  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function getPushToken(): Promise<string | null> {
  try {
    const token = await Notifications.getExpoPushTokenAsync();
    return token.data;
  } catch (error) {
    console.warn(
      '[getPushToken] Failed to retrieve token:',
      error instanceof Error ? error.message : String(error)
    );
    return null;
  }
}
