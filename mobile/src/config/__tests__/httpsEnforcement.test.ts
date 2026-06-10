/**
 * @jest-environment node
 *
 * Verifies that the app refuses to run against cleartext (HTTP) endpoints.
 * Both api.ts and authConfig.ts validate their URLs at import time, so the
 * tests reset the module registry and re-require under different env vars.
 */

const ORIGINAL_ENV = { ...process.env };

afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
  jest.resetModules();
});

describe('API_BASE_URL HTTPS enforcement', () => {
  it('throws when API_BASE_URL is HTTP', () => {
    jest.resetModules();
    process.env.EXPO_PUBLIC_API_BASE_URL = 'http://localhost:8000';
    process.env.EXPO_PUBLIC_KEYCLOAK_URL = 'https://localhost:8443';
    expect(() => require('../api')).toThrow(/API_BASE_URL must use HTTPS/);
  });

  it('throws when KEYCLOAK_BASE_URL is HTTP', () => {
    jest.resetModules();
    process.env.EXPO_PUBLIC_API_BASE_URL = 'https://localhost:8443';
    process.env.EXPO_PUBLIC_KEYCLOAK_URL = 'http://localhost:8000';
    expect(() => require('../api')).toThrow(/KEYCLOAK_BASE_URL must use HTTPS/);
  });

  it('accepts HTTPS URLs', () => {
    jest.resetModules();
    process.env.EXPO_PUBLIC_API_BASE_URL = 'https://api.tra.go.tz';
    process.env.EXPO_PUBLIC_KEYCLOAK_URL = 'https://keycloak.tra.go.tz';
    const mod = require('../api');
    expect(mod.API_BASE_URL).toBe('https://api.tra.go.tz');
    expect(mod.KEYCLOAK_BASE_URL).toBe('https://keycloak.tra.go.tz');
  });

  it('defaults to HTTPS when no env var is set', () => {
    jest.resetModules();
    delete process.env.EXPO_PUBLIC_API_BASE_URL;
    delete process.env.EXPO_PUBLIC_KEYCLOAK_URL;
    const mod = require('../api');
    expect(mod.API_BASE_URL.startsWith('https://')).toBe(true);
    expect(mod.KEYCLOAK_BASE_URL.startsWith('https://')).toBe(true);
  });
});

describe('authConfig HTTPS enforcement', () => {
  it('throws when KEYCLOAK_BASE_URL is HTTP', () => {
    jest.resetModules();
    process.env.EXPO_PUBLIC_API_BASE_URL = 'https://localhost:8443';
    process.env.EXPO_PUBLIC_KEYCLOAK_URL = 'http://localhost:8000';
    expect(() => require('../../auth/authConfig')).toThrow(
      /KEYCLOAK_BASE_URL must use HTTPS/
    );
  });

  it('builds an HTTPS issuer when configured correctly', () => {
    jest.resetModules();
    process.env.EXPO_PUBLIC_API_BASE_URL = 'https://localhost:8443';
    process.env.EXPO_PUBLIC_KEYCLOAK_URL = 'https://keycloak.tra.go.tz';
    const { authConfig } = require('../../auth/authConfig');
    expect(authConfig.issuer).toBe(
      'https://keycloak.tra.go.tz/realms/spring-boot'
    );
  });
});
