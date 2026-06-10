import axios, { AxiosInstance, AxiosError } from 'axios';
import { API_BASE_URL, API_PREFIX } from '@/lib/constants';
import { getAccessToken, setAccessToken, SESSION_STORAGE_KEY } from '@/auth/tokenStore';

export const apiClient: AxiosInstance = axios.create({
  baseURL: `${API_BASE_URL}${API_PREFIX}`,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

// Request interceptor: Add JWT to Authorization header.
// Reads the token from the in-memory store (never localStorage) so an XSS
// payload cannot harvest a persisted credential.
apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: Handle 401, redirect to login
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      setAccessToken(null);
      try {
        sessionStorage.removeItem(SESSION_STORAGE_KEY);
      } catch {
        // ignore: sessionStorage may be unavailable
      }
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;
