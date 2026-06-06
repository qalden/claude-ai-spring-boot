import { test, expect, TEST_TOKEN } from './fixtures';

test.describe('Authentication', () => {
  test('unauthenticated user visiting /persons is redirected to /login', async ({ page }) => {
    await page.goto('/persons');
    await expect(page).toHaveURL('/login');
  });

  test('unauthenticated user visiting / is redirected to /login', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL('/login');
  });

  test('login page renders email input, password input, and submit button', async ({ page }) => {
    await page.goto('/login');
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('login page shows demo credentials hint', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByText(/user@example\.com/i)).toBeVisible();
    await expect(page.getByText(/password/i)).toBeVisible();
  });

  test('successful login calls Keycloak token endpoint and navigates to /persons', async ({ page }) => {
    // Mock Keycloak token endpoint
    await page.route(/localhost:8180\/.*\/openid-connect\/token/, (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ access_token: TEST_TOKEN }),
      })
    );

    await page.goto('/login');
    await page.fill('input[type="email"]', 'user@example.com');
    await page.fill('input[type="password"]', 'password');
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL('/persons', { timeout: 5000 });
  });

  test('failed login shows error message from Keycloak', async ({ page }) => {
    // Mock Keycloak error response
    await page.route(/localhost:8180\/.*\/openid-connect\/token/, (route) =>
      route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ error_description: 'Invalid credentials' }),
      })
    );

    await page.goto('/login');
    await page.fill('input[type="email"]', 'user@example.com');
    await page.fill('input[type="password"]', 'wrongpassword');
    await page.click('button[type="submit"]');

    // Error should be shown somewhere on the page
    await expect(page.getByText(/invalid|error/i)).toBeVisible({ timeout: 3000 });
  });

  test('authenticated user can navigate to protected pages', async ({ authedPage }) => {
    // Mock the persons list API
    await authedPage.route(/localhost:8080\/api\/persons/, (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          content: [],
          page: 0,
          size: 20,
          totalElements: 0,
          totalPages: 0,
        }),
      })
    );

    await authedPage.goto('/persons');
    await expect(authedPage).toHaveURL('/persons');
    await expect(authedPage.getByText(/contacts/i)).toBeVisible();
  });
});
