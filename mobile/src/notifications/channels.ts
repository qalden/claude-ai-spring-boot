import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';

interface NotificationChannel {
  id: string;
  name: string;
  sound: string;
}

export const NOTIFICATION_CHANNELS: NotificationChannel[] = [
  {
    id: 'reminders-default',
    name: 'Reminders (Default)',
    sound: 'default',
  },
  {
    id: 'reminders-chime',
    name: 'Reminders (Chime)',
    sound: 'chime.wav',
  },
  {
    id: 'reminders-alarm',
    name: 'Reminders (Alarm)',
    sound: 'alarm.wav',
  },
];

export async function createNotificationChannels(): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }

  for (const channel of NOTIFICATION_CHANNELS) {
    try {
      await Notifications.setNotificationChannelAsync(channel.id, {
        name: channel.name,
        importance: AndroidImportance.HIGH,
        sound: channel.sound,
      });
    } catch (error) {
      console.warn(
        '[Notifications] Channel creation failed:',
        channel.id,
        error instanceof Error ? error.message : String(error)
      );
    }
  }
}
