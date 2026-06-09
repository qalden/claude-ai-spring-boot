export const ENDPOINTS = {
  persons: '/persons',
  person: (id: number) => `/persons/${id}`,
  personsBatch: '/persons/batch',
  reminders: '/reminders',
  reminder: (id: number) => `/reminders/${id}`,
  reminderSnooze: (id: number) => `/reminders/${id}/snooze`,
  apiKeys: '/api-keys',
  apiKey: (id: number) => `/api-keys/${id}`,
  devices: '/devices',
  device: (token: string) => `/devices/${encodeURIComponent(token)}`,
  notificationPrefs: '/preferences/notifications',
};
