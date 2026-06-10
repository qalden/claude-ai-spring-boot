export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ?? 'https://localhost:8443';
export const KEYCLOAK_BASE_URL =
  process.env.EXPO_PUBLIC_KEYCLOAK_URL ?? 'https://localhost:8443';
export const API_PREFIX = '/api/v1';

if (!API_BASE_URL.startsWith('https://')) {
  throw new Error('API_BASE_URL must use HTTPS, got: ' + API_BASE_URL);
}

if (!KEYCLOAK_BASE_URL.startsWith('https://')) {
  throw new Error('KEYCLOAK_BASE_URL must use HTTPS, got: ' + KEYCLOAK_BASE_URL);
}
