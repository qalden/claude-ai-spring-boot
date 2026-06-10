import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { SchedulableTriggerInputTypes } from 'expo-notifications';
import type { ReminderResponse } from '../api/types';

export async function scheduleLocalReminder(
  reminder: ReminderResponse,
  soundChannel: string = 'reminders-default'
): Promise<void> {
  const triggerDate = new Date(reminder.remindAt);

  // Validate date parsing succeeded and trigger is in the future
  if (!Number.isFinite(triggerDate.getTime()) || triggerDate <= new Date()) {
    return;
  }

  const trigger: Notifications.DateTriggerInput = {
    type: SchedulableTriggerInputTypes.DATE,
    date: triggerDate,
    ...(Platform.OS === 'android' && { channelId: soundChannel }),
  };

  await Notifications.scheduleNotificationAsync({
    content: {
      title: reminder.title,
      body: `Reminder at ${triggerDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      data: {
        reminderId: reminder.id,
      },
    },
    trigger,
  });
}

export async function cancelLocalReminder(reminderId: number): Promise<void> {
  const allNotifications =
    await Notifications.getAllScheduledNotificationsAsync();

  const matchingNotifications = allNotifications.filter((notification) => {
    const data = notification.content.data;
    const remId = data ? (data.reminderId as unknown) : undefined;
    return remId === reminderId;
  });

  for (const notification of matchingNotifications) {
    await Notifications.cancelScheduledNotificationAsync(notification.identifier);
  }
}
