export declare const ENDPOINTS: {
    PERSONS: string;
    PERSON_DETAIL: (id: number) => string;
    REMINDERS: string;
    REMINDER_DETAIL: (id: number) => string;
    REMINDERS_BY_PERSON: (personId: number) => string;
    API_KEYS: string;
    API_KEY_DETAIL: (id: number) => string;
};
export declare const buildQueryParams: (params: Record<string, any>) => string;
//# sourceMappingURL=endpoints.d.ts.map