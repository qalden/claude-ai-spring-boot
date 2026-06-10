import { KEYCLOAK_BASE_URL } from '../config/api';

if (!KEYCLOAK_BASE_URL.startsWith('https://')) {
  throw new Error('KEYCLOAK_BASE_URL must use HTTPS, got: ' + KEYCLOAK_BASE_URL);
}

export const authConfig = {
  issuer: `${KEYCLOAK_BASE_URL}/realms/spring-boot`,
  clientId: 'api-client-mobile',
  redirectUrl: 'tra.reminders://oauthredirect',
  scopes: ['openid', 'profile', 'email', 'offline_access'],
};
