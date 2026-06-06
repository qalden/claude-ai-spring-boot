export const ENDPOINTS = {
    PERSONS: '/persons',
    PERSON_DETAIL: (id) => `/persons/${id}`,
    REMINDERS: '/reminders',
    REMINDER_DETAIL: (id) => `/reminders/${id}`,
    REMINDERS_BY_PERSON: (personId) => `/persons/${personId}/reminders`,
    API_KEYS: '/api-keys',
    API_KEY_DETAIL: (id) => `/api-keys/${id}`,
};
export const buildQueryParams = (params) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            query.append(key, String(value));
        }
    });
    return query.toString() ? `?${query.toString()}` : '';
};
//# sourceMappingURL=endpoints.js.map