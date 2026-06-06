import { test as base, expect, Page } from '@playwright/test';

// Middle segment decodes to: {"sub":"testuser","tenant":"test","exp":9999999999}
// AuthContext.getCurrentUser() calls atob(token.split('.')[1]) — must be valid base64 JSON.
const TEST_TOKEN =
  'eyJhbGciOiJSUzI1NiJ9' +
  '.eyJzdWIiOiJ0ZXN0dXNlciIsInRlbmFudCI6InRlc3QiLCJleHAiOjk5OTk5OTk5OTl9' +
  '.fakesignature';

export type MockRouteOptions = {
  url: string | RegExp;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  body: unknown;
  status?: number;
};

export const test = base.extend<{
  authedPage: Page;
  mockApi: (page: Page, opts: MockRouteOptions) => Promise<void>;
}>({
  authedPage: async ({ page }, use) => {
    // addInitScript runs before any page JS — seeds localStorage before React mounts
    await page.addInitScript((token: string) => {
      window.localStorage.setItem('access_token', token);
    }, TEST_TOKEN);
    await use(page);
  },
  mockApi: async ({}, use) => {
    const mock = async (page: Page, { url, method = 'GET', body, status = 200 }: MockRouteOptions) => {
      await page.route(url, (route) => {
        if (route.request().method() !== method) return route.continue();
        return route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
      });
    };
    await use(mock);
  },
});

export { expect, TEST_TOKEN };
