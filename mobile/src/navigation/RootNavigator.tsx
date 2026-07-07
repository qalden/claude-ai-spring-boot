import React from 'react';
import { NavigationContainer, useNavigation, NavigationContainerRef } from '@react-navigation/native';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '../auth/useAuth';
import { AuthNavigator } from './AuthNavigator';
import { MainTabNavigator } from './MainTabNavigator';
import { theme } from '../config/theme';

export const navigationRef = React.createRef<NavigationContainerRef<any>>();

export function RootNavigator() {
  const { isLoading, isAuthenticated } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer ref={navigationRef} theme={theme.navigationTheme}>
      {isAuthenticated ? <MainTabNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}
