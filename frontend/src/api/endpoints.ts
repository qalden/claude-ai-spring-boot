export const ENDPOINTS = {
  PERSONS: '/persons',
  PERSON_DETAIL: (id: number) => `/persons/${id}`,
  REMINDERS: '/reminders',
  REMINDER_DETAIL: (id: number) => `/reminders/${id}`,
  REMINDERS_BY_PERSON: (personId: number) => `/persons/${personId}/reminders`,
  API_KEYS: '/api-keys',
  API_KEY_DETAIL: (id: number) => `/api-keys/${id}`,
};

export const buildQueryParams = (params: Record<string, any>): string => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      query.append(key, String(value));
    }
  });
  return query.toString() ? `?${query.toString()}` : '';
};
