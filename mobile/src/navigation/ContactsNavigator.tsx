import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ContactListScreen } from '../screens/contacts/ContactListScreen';

const Stack = createNativeStackNavigator();

export function ContactsNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="ContactList"
        component={ContactListScreen}
        options={{ title: 'Contacts' }}
      />
    </Stack.Navigator>
  );
}
