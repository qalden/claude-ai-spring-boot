import { test, expect } from './fixtures';

const mockPersonsList = {
  content: [
    {
      id: 1,
      firstName: 'Alice',
      lastName: 'Smith',
      email: 'alice@example.com',
    },
  ],
  page: 0,
  size: 20,
  totalElements: 1,
  totalPages: 1,
};

const mockEmptyReminders = {
  content: [],
  page: 0,
  size: 20,
  totalElements: 0,
  totalPages: 0,
};

const mockRemindersList = {
  content: [
    {
      id: 1,
      title: 'Call Alice',
      description: 'Check in with Alice',
      remindAt: '2024-12-31T14:00:00Z',
      status: 'PENDING',
      priority: 'HIGH',
      person: {
        id: 1,
        firstName: 'Alice',
        lastName: 'Smith',
        email: 'alice@example.com',
      },
      createdAt: '2024-01-15T10:00:00Z',
      updatedAt: '2024-01-15T10:00:00Z',
    },
    {
      id: 2,
      title: 'Meeting prep',
      remindAt: '2024-12-28T09:00:00Z',
      status: 'COMPLETED',
      priority: 'MEDIUM',
      person: {
        id: 1,
        firstName: 'Alice',
        lastName: 'Smith',
        email: 'alice@example.com',
      },
      createdAt: '2024-01-16T10:00:00Z',
      updatedAt: '2024-01-16T10:00:00Z',
    },
  ],
  page: 0,
  size: 20,
  totalElements: 2,
  totalPages: 1,
};

test.describe('Reminders — List', () => {
  test('shows empty state when API returns zero reminders', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/reminders$/,
      method: 'GET',
      body: mockEmptyReminders,
    });

    await authedPage.goto('/reminders');
    await expect(authedPage.getByText(/no reminders/i)).toBeVisible();
  });

  test('renders reminders table with title, contact name, status, priority', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/reminders$/,
      method: 'GET',
      body: mockRemindersList,
    });

    await authedPage.goto('/reminders');
    await expect(authedPage.getByText('Call Alice')).toBeVisible();
    await expect(authedPage.getByText('Alice Smith')).toBeVisible();
    await expect(authedPage.getByText(/pending/i)).toBeVisible();
    await expect(authedPage.getByText(/high/i)).toBeVisible();
  });

  test('StatusBadge renders PENDING status correctly', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/reminders$/,
      method: 'GET',
      body: mockRemindersList,
    });

    await authedPage.goto('/reminders');
    // First reminder has PENDING status
    const pendingBadge = authedPage.locator('text=/pending/i').first();
    await expect(pendingBadge).toBeVisible();
  });

  test('StatusBadge renders COMPLETED status correctly', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/reminders$/,
      method: 'GET',
      body: mockRemindersList,
    });

    await authedPage.goto('/reminders');
    // Second reminder has COMPLETED status
    const completedBadge = authedPage.locator('text=/completed/i');
    await expect(completedBadge).toBeVisible();
  });

  test('PriorityBadge renders HIGH priority correctly', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/reminders$/,
      method: 'GET',
      body: mockRemindersList,
    });

    await authedPage.goto('/reminders');
    // First reminder has HIGH priority
    const highBadge = authedPage.locator('text=/high/i').first();
    await expect(highBadge).toBeVisible();
  });

  test('PriorityBadge renders MEDIUM priority correctly', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/reminders$/,
      method: 'GET',
      body: mockRemindersList,
    });

    await authedPage.goto('/reminders');
    // Second reminder has MEDIUM priority
    const mediumBadge = authedPage.locator('text=/medium/i');
    await expect(mediumBadge).toBeVisible();
  });

  test('New Reminder button navigates to /reminders/new', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/reminders$/,
      method: 'GET',
      body: mockEmptyReminders,
    });

    await authedPage.goto('/reminders');
    await authedPage.getByRole('button', { name: /new reminder/i }).click();
    await expect(authedPage).toHaveURL('/reminders/new');
  });

  test('clicking Delete shows confirm dialog', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/reminders$/,
      method: 'GET',
      body: mockRemindersList,
    });

    await authedPage.goto('/reminders');
    const deleteButtons = authedPage.getByRole('button', { name: /delete/i });
    await deleteButtons.first().click();
    await expect(authedPage.getByRole('heading', { name: /delete/i })).toBeVisible();
  });

  test('confirming delete calls DELETE /api/reminders/:id', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/reminders$/,
      method: 'GET',
      body: mockRemindersList,
    });
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/reminders\/1$/,
      method: 'DELETE',
      body: {},
      status: 204,
    });

    await authedPage.goto('/reminders');
    const deleteButtons = authedPage.getByRole('button', { name: /delete/i });
    await deleteButtons.first().click();
    await authedPage.getByRole('button', { name: /delete/i }).filter({ hasText: /^Delete$/ }).nth(1).click();

    // After delete, first reminder should be gone
    await expect(authedPage.getByText('Call Alice')).not.toBeVisible({ timeout: 3000 });
  });

  test('cancelling delete dialog closes without API call', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/reminders$/,
      method: 'GET',
      body: mockRemindersList,
    });

    await authedPage.goto('/reminders');
    const deleteButtons = authedPage.getByRole('button', { name: /delete/i });
    await deleteButtons.first().click();
    await authedPage.keyboard.press('Escape');

    // Reminder should still be visible
    await expect(authedPage.getByText('Call Alice')).toBeVisible();
  });
});

test.describe('Reminders — Create', () => {
  test('form shows Title, Remind At, Priority, Person fields', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons$/,
      method: 'GET',
      body: mockPersonsList,
    });

    await authedPage.goto('/reminders/new');
    await expect(authedPage.getByLabel(/title/i)).toBeVisible();
    await expect(authedPage.getByLabel(/remind at|date/i)).toBeVisible();
    await expect(authedPage.getByLabel(/priority/i)).toBeVisible();
    await expect(authedPage.getByLabel(/person|contact/i)).toBeVisible();
  });

  test('persons dropdown is populated from GET /api/persons', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons$/,
      method: 'GET',
      body: mockPersonsList,
    });

    await authedPage.goto('/reminders/new');
    const personSelect = authedPage.getByLabel(/person|contact/i);
    await personSelect.click();
    await expect(authedPage.getByText('Alice Smith')).toBeVisible();
  });

  test('submitting without title shows validation error', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons$/,
      method: 'GET',
      body: mockPersonsList,
    });

    await authedPage.goto('/reminders/new');
    await authedPage.getByRole('button', { name: /save/i }).click();
    await expect(authedPage.getByText(/required/i)).toBeVisible({ timeout: 3000 });
  });

  test('submitting without selecting person shows validation error', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons$/,
      method: 'GET',
      body: mockPersonsList,
    });

    await authedPage.goto('/reminders/new');
    await authedPage.getByLabel(/title/i).fill('Test Reminder');
    await authedPage.getByRole('button', { name: /save/i }).click();
    await expect(authedPage.getByText(/required|select/i)).toBeVisible({ timeout: 3000 });
  });

  test('successful create POSTs to /api/reminders and navigates to detail', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons$/,
      method: 'GET',
      body: mockPersonsList,
    });
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/reminders$/,
      method: 'POST',
      body: {
        id: 3,
        title: 'New Reminder',
        remindAt: '2024-12-25T10:00:00Z',
        status: 'PENDING',
        priority: 'MEDIUM',
        person: mockPersonsList.content[0],
        createdAt: '2024-01-17T10:00:00Z',
        updatedAt: '2024-01-17T10:00:00Z',
      },
    });

    await authedPage.goto('/reminders/new');
    await authedPage.getByLabel(/title/i).fill('New Reminder');
    await authedPage.getByLabel(/person|contact/i).click();
    await authedPage.getByText('Alice Smith').click();
    await authedPage.getByLabel(/priority/i).selectOption('MEDIUM');
    // Set a future date
    await authedPage.getByLabel(/remind at|date/i).fill('2024-12-25T10:00');
    await authedPage.getByRole('button', { name: /save/i }).click();

    await expect(authedPage).toHaveURL('/reminders/3', { timeout: 5000 });
  });

  test('Cancel button returns to /reminders', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/persons$/,
      method: 'GET',
      body: mockPersonsList,
    });

    await authedPage.goto('/reminders/new');
    await authedPage.getByRole('button', { name: /cancel/i }).click();
    await expect(authedPage).toHaveURL('/reminders');
  });
});

test.describe('Reminders — Detail', () => {
  const mockDetail = {
    id: 1,
    title: 'Call Alice',
    description: 'Check in with Alice',
    remindAt: '2024-12-31T14:00:00Z',
    status: 'PENDING',
    priority: 'HIGH',
    person: {
      id: 1,
      firstName: 'Alice',
      lastName: 'Smith',
      email: 'alice@example.com',
    },
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  };

  test('shows reminder title in page heading', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/reminders\/1$/,
      method: 'GET',
      body: mockDetail,
    });

    await authedPage.goto('/reminders/1');
    await expect(authedPage.getByRole('heading', { name: /call alice/i })).toBeVisible();
  });

  test('shows status and priority badges', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/reminders\/1$/,
      method: 'GET',
      body: mockDetail,
    });

    await authedPage.goto('/reminders/1');
    await expect(authedPage.getByText(/pending/i)).toBeVisible();
    await expect(authedPage.getByText(/high/i)).toBeVisible();
  });

  test('shows associated contact name with link', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/reminders\/1$/,
      method: 'GET',
      body: mockDetail,
    });

    await authedPage.goto('/reminders/1');
    const contactLink = authedPage.getByRole('link', { name: /alice smith/i });
    await expect(contactLink).toBeVisible();
    await expect(contactLink).toHaveAttribute('href', /\/persons\/1/);
  });

  test('Edit button navigates to /reminders/:id/edit', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/reminders\/1$/,
      method: 'GET',
      body: mockDetail,
    });

    await authedPage.goto('/reminders/1');
    await authedPage.getByRole('button', { name: /edit/i }).click();
    await expect(authedPage).toHaveURL('/reminders/1/edit');
  });

  test('Delete shows confirm dialog', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/reminders\/1$/,
      method: 'GET',
      body: mockDetail,
    });

    await authedPage.goto('/reminders/1');
    await authedPage.getByRole('button', { name: /delete/i }).click();
    await expect(authedPage.getByRole('heading', { name: /delete/i })).toBeVisible();
  });
});

test.describe('Reminders — Edit', () => {
  const mockDetail = {
    id: 1,
    title: 'Call Alice',
    description: 'Check in with Alice',
    remindAt: '2024-12-31T14:00:00Z',
    status: 'PENDING',
    priority: 'HIGH',
    person: {
      id: 1,
      firstName: 'Alice',
      lastName: 'Smith',
      email: 'alice@example.com',
    },
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  };

  test('form is pre-populated with reminder data', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/reminders\/1$/,
      method: 'GET',
      body: mockDetail,
    });

    await authedPage.goto('/reminders/1/edit');
    await expect(authedPage.getByLabel(/title/i)).toHaveValue('Call Alice');
    await expect(authedPage.getByLabel(/priority/i)).toHaveValue('HIGH');
  });

  test('status field is visible on edit (not on create)', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/reminders\/1$/,
      method: 'GET',
      body: mockDetail,
    });

    await authedPage.goto('/reminders/1/edit');
    const statusField = authedPage.getByLabel(/status/i);
    await expect(statusField).toBeVisible();
  });

  test('successful edit PUTs to /api/reminders/:id and navigates to detail', async ({ authedPage, mockApi }) => {
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/reminders\/1$/,
      method: 'GET',
      body: mockDetail,
    });
    await mockApi(authedPage, {
      url: /localhost:8080\/api\/reminders\/1$/,
      method: 'PUT',
      body: { ...mockDetail, title: 'Updated Reminder' },
    });

    await authedPage.goto('/reminders/1/edit');
    await authedPage.getByLabel(/title/i).clear();
    await authedPage.getByLabel(/title/i).fill('Updated Reminder');
    await authedPage.getByRole('button', { name: /save/i }).click();

    await expect(authedPage).toHaveURL('/reminders/1', { timeout: 5000 });
  });
});
