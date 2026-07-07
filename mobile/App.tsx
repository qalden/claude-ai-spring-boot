import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import NetInfo from '@react-native-community/netinfo';
import { PaperProvider } from 'react-native-paper';
import { AuthProvider, useAuthContext } from './src/auth/AuthContext';
import { setAuthTokenGetter, setLoginNavigator } from './src/api/client';
import { apiClient } from './src/api/client';
import { RootNavigator, navigationRef } from './src/navigation/RootNavigator';
import { registerNotificationHandlers } from './src/notifications/handlers';
import { offlineQueue } from './src/utils/offlineQueue';
import { configureCertificatePinning } from './src/security/certificatePinning';
import { paperTheme } from './src/config/theme';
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

  // Initialize security features on app startup
  React.useEffect(() => {
    configureCertificatePinning();
  }, []);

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

  // Flush offline queue when connection is restored
  React.useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      if (state.isConnected) {
        offlineQueue.flush(apiClient).catch((error) => {
          console.error('[App] Offline queue flush failed:', error);
        });
      }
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
    <PaperProvider theme={paperTheme}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </QueryClientProvider>
    </PaperProvider>
  );
}
