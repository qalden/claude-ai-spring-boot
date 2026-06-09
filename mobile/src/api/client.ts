import axios from 'axios';
import { API_BASE_URL, API_PREFIX } from '../config/api';

let _navigateToLogin: (() => void) | null = null;
let _getValidAccessToken: (() => Promise<string | null>) | null = null;

export function setLoginNavigator(fn: () => void) {
  _navigateToLogin = fn;
}

export function setAuthTokenGetter(fn: () => Promise<string | null>) {
  _getValidAccessToken = fn;
}

export const apiClient = axios.create({
  baseURL: `${API_BASE_URL}${API_PREFIX}`,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 15000,
});

apiClient.interceptors.request.use(async (config) => {
  if (_getValidAccessToken) {
    const token = await _getValidAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

apiClient.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (error.response?.status === 401) {
      _navigateToLogin?.();
    }
    return Promise.reject(error);
  }
);

export default apiClient;
