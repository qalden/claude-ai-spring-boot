import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import React from 'react';
import { AuthProvider } from '@/auth/AuthContext';
import { useAuth } from '@/auth/useAuth';
import { getAccessToken, SESSION_STORAGE_KEY } from '@/auth/tokenStore';

// A minimal, syntactically valid JWT (header.payload.signature) whose payload
// decodes to a known sub/tenant. Not signed — only the payload shape matters.
const PAYLOAD = { sub: 'user-1', tenant: 'acme', iat: 1, exp: 9999999999 };
const FAKE_JWT = `header.${btoa(JSON.stringify(PAYLOAD))}.sig`;

const wrapper = ({ children }: { children: React.ReactNode }) =>
  React.createElement(AuthProvider, null, children);

describe('token storage security', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('does NOT persist the access token in localStorage on login', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    act(() => result.current.login(FAKE_JWT));

    // The core security guarantee: nothing in localStorage.
    expect(localStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
    expect(localStorage.length).toBe(0);
  });

  it('keeps the token in the in-memory store after login', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    act(() => result.current.login(FAKE_JWT));

    expect(result.current.isAuthenticated).toBe(true);
    expect(getAccessToken()).toBe(FAKE_JWT);
  });

  it('mirrors the token to sessionStorage for same-tab reload survival', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    act(() => result.current.login(FAKE_JWT));

    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBe(FAKE_JWT);
  });

  it('clears in-memory and sessionStorage token on logout (and never localStorage)', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    act(() => result.current.login(FAKE_JWT));
    act(() => result.current.logout());

    expect(result.current.isAuthenticated).toBe(false);
    expect(getAccessToken()).toBeNull();
    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
    expect(localStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
  });

  it('restores a token from sessionStorage on mount but never reads localStorage', () => {
    sessionStorage.setItem(SESSION_STORAGE_KEY, FAKE_JWT);

    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.isAuthenticated).toBe(true);
    expect(getAccessToken()).toBe(FAKE_JWT);
    expect(localStorage.length).toBe(0);
  });

  it('decodes the current user from the in-memory token', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    act(() => result.current.login(FAKE_JWT));

    const user = result.current.getCurrentUser();
    expect(user?.sub).toBe('user-1');
    expect(user?.tenant).toBe('acme');
  });
});
