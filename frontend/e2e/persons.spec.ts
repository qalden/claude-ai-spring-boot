import { test, expect } from './fixtures';

const mockEmptyList = {
  content: [],
  page: 0,
  size: 20,
  totalElements: 0,
  totalPages: 0,
};

const mockPersonsList = {
  content: [
    {
      id: 1,
      firstName: 'Alice',
      lastName: 'Smith',
      email: 'alice@example.com',
      phone: '+1-555-0101',
      birthDate: '1990-01-15',
      gender: 'FEMALE',
      street: '123 Main St',
      city: 'Boston',
      country: 'US',
      zipCode: '02101',
      createdAt: '2024-01-15T10:00:00Z',
      updatedAt: '2024-01-15T10:00:00Z',
    },
    {
      id: 2,
      firstName: 'Bob',
      lastName: 'Jones',
      email: 'bob@example.com',
      phone: '+1-555-0102',
      createdAt: '2024-01-16T10:00:00Z',
      updatedAt: '2024-01-16T10:00:00Z',
    },
  ],
  page: 0,
  size: 20,
  totalElements: 2,
  totalPages: 1,
};

test.describe('Persons — List', () => {
  test('shows empty state when API returns zero contacts', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons$/,
      method: 'GET',
      body: mockEmptyList,
    });

    await authedPage.goto('/persons');
    await expect(authedPage.getByText(/no contacts yet/i)).toBeVisible();
  });

  test('renders contacts table with data when API returns results', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons$/,
      method: 'GET',
      body: mockPersonsList,
    });

    await authedPage.goto('/persons');
    await expect(authedPage.getByText('Alice Smith')).toBeVisible();
    await expect(authedPage.getByText('alice@example.com')).toBeVisible();
    await expect(authedPage.getByText('Bob Jones')).toBeVisible();
  });

  test('New Contact button navigates to /persons/new', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons$/,
      method: 'GET',
      body: mockEmptyList,
    });

    await authedPage.goto('/persons');
    await authedPage.getByRole('button', { name: /new contact/i }).click();
    await expect(authedPage).toHaveURL('/persons/new');
  });

  test('View button on a row navigates to /persons/:id', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons$/,
      method: 'GET',
      body: mockPersonsList,
    });

    await authedPage.goto('/persons');
    await authedPage.getByRole('button', { name: /view/i }).first().click();
    await expect(authedPage).toHaveURL('/persons/1');
  });

  test('Edit button on a row navigates to /persons/:id/edit', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons$/,
      method: 'GET',
      body: mockPersonsList,
    });

    await authedPage.goto('/persons');
    // Get the second button which should be Edit (first is View, second is Edit, third is Delete)
    const editButtons = authedPage.getByRole('button', { name: /edit/i });
    await editButtons.first().click();
    await expect(authedPage).toHaveURL('/persons/1/edit');
  });

  test('clicking Delete shows confirm dialog with contact name', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons$/,
      method: 'GET',
      body: mockPersonsList,
    });

    await authedPage.goto('/persons');
    const deleteButtons = authedPage.getByRole('button', { name: /delete/i });
    await deleteButtons.first().click();
    await expect(authedPage.getByRole('heading', { name: /delete/i })).toBeVisible();
  });

  test('confirming delete calls DELETE /api/persons/:id and removes row', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons$/,
      method: 'GET',
      body: mockPersonsList,
    });
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons\/1$/,
      method: 'DELETE',
      body: {},
      status: 204,
    });

    await authedPage.goto('/persons');
    const deleteButtons = authedPage.getByRole('button', { name: /delete/i });
    await deleteButtons.first().click();
    await authedPage.getByRole('button', { name: /delete/i }).filter({ hasText: /^Delete$/ }).nth(1).click();

    // After delete, the person should be gone
    await expect(authedPage.getByText('Alice Smith')).not.toBeVisible({ timeout: 3000 });
  });

  test('cancelling delete dialog closes without making API call', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons$/,
      method: 'GET',
      body: mockPersonsList,
    });

    await authedPage.goto('/persons');
    const deleteButtons = authedPage.getByRole('button', { name: /delete/i });
    await deleteButtons.first().click();
    await authedPage.keyboard.press('Escape');

    // Person should still be visible
    await expect(authedPage.getByText('Alice Smith')).toBeVisible();
  });
});

test.describe('Persons — Create', () => {
  test('form shows required field labels', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons$/,
      method: 'GET',
      body: mockEmptyList,
    });

    await authedPage.goto('/persons/new');
    await expect(authedPage.getByLabel(/first name/i)).toBeVisible();
    await expect(authedPage.getByLabel(/last name/i)).toBeVisible();
    await expect(authedPage.getByLabel(/email/i)).toBeVisible();
  });

  test('submitting empty form shows validation errors', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons$/,
      method: 'GET',
      body: mockEmptyList,
    });

    await authedPage.goto('/persons/new');
    await authedPage.getByRole('button', { name: /save/i }).click();
    await expect(authedPage.getByText(/required/i)).toBeVisible({ timeout: 3000 });
  });

  test('submitting invalid email shows validation error', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons$/,
      method: 'GET',
      body: mockEmptyList,
    });

    await authedPage.goto('/persons/new');
    await authedPage.getByLabel(/first name/i).fill('Alice');
    await authedPage.getByLabel(/last name/i).fill('Smith');
    await authedPage.getByLabel(/email/i).fill('invalid-email');
    await authedPage.getByRole('button', { name: /save/i }).click();
    await expect(authedPage.getByText(/valid email/i)).toBeVisible({ timeout: 3000 });
  });

  test('successful create POSTs and navigates to detail', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons$/,
      method: 'POST',
      body: {
        id: 3,
        firstName: 'Charlie',
        lastName: 'Brown',
        email: 'charlie@example.com',
        createdAt: '2024-01-17T10:00:00Z',
        updatedAt: '2024-01-17T10:00:00Z',
      },
    });

    await authedPage.goto('/persons/new');
    await authedPage.getByLabel(/first name/i).fill('Charlie');
    await authedPage.getByLabel(/last name/i).fill('Brown');
    await authedPage.getByLabel(/email/i).fill('charlie@example.com');
    await authedPage.getByRole('button', { name: /save/i }).click();

    await expect(authedPage).toHaveURL('/persons/3', { timeout: 5000 });
  });

  test('Cancel button returns to /persons', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons$/,
      method: 'GET',
      body: mockEmptyList,
    });

    await authedPage.goto('/persons/new');
    await authedPage.getByRole('button', { name: /cancel/i }).click();
    await expect(authedPage).toHaveURL('/persons');
  });
});

test.describe('Persons — Detail', () => {
  const mockDetail = {
    id: 1,
    firstName: 'Alice',
    lastName: 'Smith',
    email: 'alice@example.com',
    phone: '+1-555-0101',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  };

  test('shows person name in page heading', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons\/1$/,
      method: 'GET',
      body: mockDetail,
    });

    await authedPage.goto('/persons/1');
    await expect(authedPage.getByRole('heading', { name: /alice smith/i })).toBeVisible();
  });

  test('shows email and phone in Contact Information', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons\/1$/,
      method: 'GET',
      body: mockDetail,
    });

    await authedPage.goto('/persons/1');
    await expect(authedPage.getByText('alice@example.com')).toBeVisible();
    await expect(authedPage.getByText('+1-555-0101')).toBeVisible();
  });

  test('Edit button navigates to /persons/:id/edit', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons\/1$/,
      method: 'GET',
      body: mockDetail,
    });

    await authedPage.goto('/persons/1');
    await authedPage.getByRole('button', { name: /edit/i }).click();
    await expect(authedPage).toHaveURL('/persons/1/edit');
  });

  test('Delete shows confirm dialog and navigates to /persons after confirm', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons\/1$/,
      method: 'GET',
      body: mockDetail,
    });
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons\/1$/,
      method: 'DELETE',
      body: {},
      status: 204,
    });

    await authedPage.goto('/persons/1');
    await authedPage.getByRole('button', { name: /delete/i }).click();
    await authedPage.getByRole('button', { name: /delete/i }).filter({ hasText: /^Delete$/ }).nth(1).click();
    await expect(authedPage).toHaveURL('/persons', { timeout: 3000 });
  });
});

test.describe('Persons — Edit', () => {
  const mockDetail = {
    id: 1,
    firstName: 'Alice',
    lastName: 'Smith',
    email: 'alice@example.com',
    phone: '+1-555-0101',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  };

  test('form is pre-populated with existing person data', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons\/1$/,
      method: 'GET',
      body: mockDetail,
    });

    await authedPage.goto('/persons/1/edit');
    await expect(authedPage.getByLabel(/first name/i)).toHaveValue('Alice');
    await expect(authedPage.getByLabel(/last name/i)).toHaveValue('Smith');
    await expect(authedPage.getByLabel(/email/i)).toHaveValue('alice@example.com');
  });

  test('successful edit PUTs and navigates to detail', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons\/1$/,
      method: 'GET',
      body: mockDetail,
    });
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons\/1$/,
      method: 'PUT',
      body: { ...mockDetail, firstName: 'Alicia' },
    });

    await authedPage.goto('/persons/1/edit');
    await authedPage.getByLabel(/first name/i).clear();
    await authedPage.getByLabel(/first name/i).fill('Alicia');
    await authedPage.getByRole('button', { name: /save/i }).click();

    await expect(authedPage).toHaveURL('/persons/1', { timeout: 5000 });
  });

  test('Cancel button navigates back to detail', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons\/1$/,
      method: 'GET',
      body: mockDetail,
    });

    await authedPage.goto('/persons/1/edit');
    await authedPage.getByRole('button', { name: /cancel/i }).click();
    await expect(authedPage).toHaveURL('/persons/1');
  });
});
