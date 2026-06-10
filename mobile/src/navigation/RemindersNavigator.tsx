import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ReminderListScreen } from '../screens/reminders/ReminderListScreen';
import { ReminderDetailScreen } from '../screens/reminders/ReminderDetailScreen';
import { ReminderCreateScreen } from '../screens/reminders/ReminderCreateScreen';
import { ReminderEditScreen } from '../screens/reminders/ReminderEditScreen';

const Stack = createNativeStackNavigator();

export function RemindersNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="ReminderList"
        component={ReminderListScreen}
        options={{ title: 'Reminders' }}
      />
      <Stack.Screen
        name="ReminderDetail"
        component={ReminderDetailScreen}
        options={{ title: 'Reminder Details' }}
      />
      <Stack.Screen
        name="ReminderCreate"
        component={ReminderCreateScreen}
        options={{ title: 'New Reminder' }}
      />
      <Stack.Screen
        name="ReminderEdit"
        component={ReminderEditScreen}
        options={{ title: 'Edit Reminder' }}
      />
    </Stack.Navigator>
  );
}
