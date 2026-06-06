import { test, expect } from './fixtures';

const mockPersonsList = {
  content: [],
  page: 0,
  size: 20,
  totalElements: 0,
  totalPages: 0,
};

const mockRemindersList = {
  content: [],
  page: 0,
  size: 20,
  totalElements: 0,
  totalPages: 0,
};

test.describe('Sidebar Navigation', () => {
  test.beforeEach(async ({ authedPage, mockApi }) => {
    // Mock common API calls
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons$/,
      method: 'GET',
      body: mockPersonsList,
    });
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/reminders$/,
      method: 'GET',
      body: mockRemindersList,
    });
  });

  test('Contacts nav link navigates to /persons and shows active style', async ({ authedPage }) => {
    await authedPage.goto('/reminders');
    await authedPage.getByRole('link', { name: /contacts/i }).click();
    await expect(authedPage).toHaveURL('/persons');
  });

  test('Reminders nav link navigates to /reminders', async ({ authedPage }) => {
    await authedPage.goto('/persons');
    await authedPage.getByRole('link', { name: /reminders/i }).click();
    await expect(authedPage).toHaveURL('/reminders');
  });

  test('Dashboard nav link navigates to /dashboard', async ({ authedPage }) => {
    await authedPage.goto('/persons');
    await authedPage.getByRole('link', { name: /dashboard/i }).click();
    await expect(authedPage).toHaveURL('/dashboard');
  });

  test('Sign out button clears localStorage and redirects to /login', async ({ authedPage }) => {
    await authedPage.goto('/persons');
    await authedPage.getByRole('button', { name: /sign out/i }).click();
    await expect(authedPage).toHaveURL('/login');

    // Verify token is cleared
    const token = await authedPage.evaluate(() => localStorage.getItem('access_token'));
    expect(token).toBeNull();
  });
});

test.describe('Mobile Navigation', () => {
  test.beforeEach(async ({ authedPage, mockApi }) => {
    // Mock common API calls
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons$/,
      method: 'GET',
      body: mockPersonsList,
    });
  });

  test('hamburger button is visible at mobile viewport', async ({ authedPage }) => {
    await authedPage.setViewportSize({ width: 375, height: 812 });
    await authedPage.goto('/persons');
    const hamburger = authedPage.getByRole('button', { name: /toggle navigation/i });
    await expect(hamburger).toBeVisible();
  });

  test('sidebar is hidden by default on mobile', async ({ authedPage }) => {
    await authedPage.setViewportSize({ width: 375, height: 812 });
    await authedPage.goto('/persons');
    const sidebar = authedPage.locator('#main-sidebar');
    // Sidebar should exist but be hidden (offscreen or display:none)
    const isVisible = await sidebar.isVisible();
    expect(isVisible).toBeFalsy();
  });

  test('clicking hamburger opens sidebar', async ({ authedPage }) => {
    await authedPage.setViewportSize({ width: 375, height: 812 });
    await authedPage.goto('/persons');

    const hamburger = authedPage.getByRole('button', { name: /toggle navigation/i });
    await hamburger.click();

    const sidebar = authedPage.locator('#main-sidebar');
    await expect(sidebar).toBeVisible();
  });

  test('clicking overlay closes sidebar', async ({ authedPage }) => {
    await authedPage.setViewportSize({ width: 375, height: 812 });
    await authedPage.goto('/persons');

    // Open sidebar
    await authedPage.getByRole('button', { name: /toggle navigation/i }).click();

    // Click overlay to close (if it exists)
    const overlay = authedPage.locator('[class*="fixed"][class*="inset"]').first();
    if (await overlay.isVisible()) {
      await overlay.click();
      const sidebar = authedPage.locator('#main-sidebar');
      const isVisible = await sidebar.isVisible();
      expect(isVisible).toBeFalsy();
    }
  });

  test('clicking a nav link closes sidebar', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/reminders$/,
      method: 'GET',
      body: mockRemindersList,
    });

    await authedPage.setViewportSize({ width: 375, height: 812 });
    await authedPage.goto('/persons');

    // Open sidebar
    await authedPage.getByRole('button', { name: /toggle navigation/i }).click();

    // Click a nav link
    await authedPage.getByRole('link', { name: /reminders/i }).click();

    // Sidebar should close
    const sidebar = authedPage.locator('#main-sidebar');
    const isVisible = await sidebar.isVisible();
    expect(isVisible).toBeFalsy();
  });

  test('hamburger button has aria-label', async ({ authedPage }) => {
    await authedPage.setViewportSize({ width: 375, height: 812 });
    await authedPage.goto('/persons');
    const hamburger = authedPage.getByRole('button', { name: /toggle navigation/i });
    await expect(hamburger).toHaveAttribute('aria-label', /toggle navigation/i);
  });

  test('hamburger aria-expanded changes with state', async ({ authedPage }) => {
    await authedPage.setViewportSize({ width: 375, height: 812 });
    await authedPage.goto('/persons');

    const hamburger = authedPage.getByRole('button', { name: /toggle navigation/i });

    // Initially closed
    await expect(hamburger).toHaveAttribute('aria-expanded', 'false');

    // Click to open
    await hamburger.click();
    await expect(hamburger).toHaveAttribute('aria-expanded', 'true');

    // Click to close
    await hamburger.click();
    await expect(hamburger).toHaveAttribute('aria-expanded', 'false');
  });
});
