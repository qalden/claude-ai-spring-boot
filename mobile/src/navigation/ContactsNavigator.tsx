import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ContactListScreen } from '../screens/contacts/ContactListScreen';
import { ContactDetailScreen } from '../screens/contacts/ContactDetailScreen';
import { ContactCreateScreen } from '../screens/contacts/ContactCreateScreen';
import { ContactEditScreen } from '../screens/contacts/ContactEditScreen';
import { ContactImportScreen } from '../screens/contacts/ContactImportScreen';

const Stack = createNativeStackNavigator();

export function ContactsNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="ContactList"
        component={ContactListScreen}
        options={{ title: 'Contacts' }}
      />
      <Stack.Screen
        name="ContactDetail"
        component={ContactDetailScreen}
        options={({ route }: any) => ({
          title: 'Contact Details',
          headerBackTitle: 'Back',
        })}
      />
      <Stack.Screen
        name="ContactCreate"
        component={ContactCreateScreen}
        options={{ title: 'New Contact' }}
      />
      <Stack.Screen
        name="ContactEdit"
        component={ContactEditScreen}
        options={{ title: 'Edit Contact' }}
      />
      <Stack.Screen
        name="ContactImport"
        component={ContactImportScreen}
        options={{ title: 'Import Contacts' }}
      />
    </Stack.Navigator>
  );
}
