// In-memory access token store.
//
// Security: the access token is held in a module-scoped variable (memory) and
// is NEVER written to localStorage. localStorage is readable by any injected
// script, so an XSS payload could exfiltrate a persisted token. An in-memory
// token is only reachable via this module's closure and is lost on full page
// reload, shrinking the exposure window.
//
// A sessionStorage mirror is kept purely as a reload-survival convenience for
// the same tab; it is cleared when the tab closes and on logout. The React
// AuthProvider owns reading/writing sessionStorage — this module is the bridge
// that lets the non-React axios client read the current token synchronously.

const SESSION_KEY = 'access_token';

let accessToken: string | null = null;

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export const SESSION_STORAGE_KEY = SESSION_KEY;
