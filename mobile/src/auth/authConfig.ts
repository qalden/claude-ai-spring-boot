import { KEYCLOAK_BASE_URL } from '../config/api';

export const authConfig = {
  issuer: `${KEYCLOAK_BASE_URL}/realms/spring-boot`,
  clientId: 'api-client-mobile',
  redirectUrl: 'tra.reminders://oauthredirect',
  scopes: ['openid', 'profile', 'email', 'offline_access'],
};
