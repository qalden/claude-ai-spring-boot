import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuthContext } from './src/auth/AuthContext';
import { setAuthTokenGetter, setLoginNavigator } from './src/api/client';
import { RootNavigator, navigationRef } from './src/navigation/RootNavigator';
import { registerNotificationHandlers } from './src/notifications/handlers';
import Toast from 'react-native-toast-message';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      retry: 1,
    },
    mutations: {
      retry: 0,
    },
  },
});

function AppContent() {
  const { getValidAccessToken } = useAuthContext();

  React.useEffect(() => {
    setAuthTokenGetter(getValidAccessToken);
  }, [getValidAccessToken]);

  // Initialize notification handlers once on mount, no dependencies needed
  React.useEffect(() => {
    const unsubscribe = registerNotificationHandlers((id) => {
      if (!navigationRef.current) {
        console.warn('[Notification] Navigation ref not ready, notification skipped');
        return;
      }

      navigationRef.current.navigate('Reminders', {
        screen: 'ReminderDetail',
        params: { id },
      });
    });

    return () => {
      unsubscribe();
    };
  }, []);

  return (
    <>
      <RootNavigator />
      <Toast />
    </>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </QueryClientProvider>
  );
}
