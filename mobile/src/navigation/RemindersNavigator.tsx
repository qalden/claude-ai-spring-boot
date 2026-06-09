import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ReminderListScreen } from '../screens/reminders/ReminderListScreen';

const Stack = createNativeStackNavigator();

export function RemindersNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="ReminderList"
        component={ReminderListScreen}
        options={{ title: 'Reminders' }}
      />
    </Stack.Navigator>
  );
}
