import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
// @ts-ignore
import { Ionicons } from '@expo/vector-icons';
import { ContactsNavigator } from './ContactsNavigator';
import { RemindersNavigator } from './RemindersNavigator';
import { DashboardScreen } from '../screens/dashboard/DashboardScreen';
import { ProfileNavigator } from './ProfileNavigator';
import { theme } from '../config/theme';

const Tab = createBottomTabNavigator();

export function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.accentNeutral,
        tabBarIcon: ({ focused, color, size }) => {
          const icons: Record<string, string> = {
            Contacts: focused ? 'people' : 'people-outline',
            Reminders: focused ? 'alarm' : 'alarm-outline',
            Dashboard: focused ? 'grid' : 'grid-outline',
            Profile: focused ? 'person' : 'person-outline',
          };
          return (
            <Ionicons
              name={icons[route.name] as any}
              size={size}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen
        name="Contacts"
        component={ContactsNavigator}
        options={{ headerShown: false }}
      />
      <Tab.Screen
        name="Reminders"
        component={RemindersNavigator}
        options={{ headerShown: false }}
      />
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ title: 'Dashboard' }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileNavigator}
        options={{ headerShown: false }}
      />
    </Tab.Navigator>
  );
}
