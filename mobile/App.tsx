import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuthContext } from './src/auth/AuthContext';
import { setAuthTokenGetter, setLoginNavigator } from './src/api/client';
import { RootNavigator } from './src/navigation/RootNavigator';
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
