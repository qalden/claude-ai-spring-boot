import { describe, it, expect } from 'vitest';
import { AxiosError } from 'axios';
import { mapApiError } from '@/lib/api-errors';
describe('mapApiError', () => {
    it('handles 400 with field errors', () => {
        const error = new AxiosError('Bad Request', '400', undefined, undefined, {
            status: 400,
            statusText: 'Bad Request',
            data: {
                title: 'Validation failed',
                status: 400,
                errors: {
                    email: 'Invalid email format',
                    firstName: 'First name is required',
                },
            },
            headers: {},
            config: {},
        });
        const result = mapApiError(error);
        expect(result.title).toBe('Validation failed');
        expect(result.fields?.email).toBe('Invalid email format');
        expect(result.fields?.firstName).toBe('First name is required');
    });
    it('handles 409 Conflict', () => {
        const error = new AxiosError('Conflict', '409', undefined, undefined, {
            status: 409,
            statusText: 'Conflict',
            data: {
                title: 'Conflict',
                detail: 'Person has dependent reminders',
                status: 409,
            },
            headers: {},
            config: {},
        });
        const result = mapApiError(error);
        expect(result.title).toContain('Conflict');
        expect(result.message).toContain('Person has dependent reminders');
    });
    it('handles 422 Unprocessable Entity', () => {
        const error = new AxiosError('Invalid State', '422', undefined, undefined, {
            status: 422,
            statusText: 'Unprocessable Entity',
            data: {
                title: 'Invalid state transition',
                detail: 'Cannot cancel a completed reminder',
                status: 422,
            },
            headers: {},
            config: {},
        });
        const result = mapApiError(error);
        expect(result.title).toContain('Invalid state transition');
        expect(result.message).toContain('Cannot cancel a completed reminder');
    });
    it('handles network error with no response', () => {
        const error = new AxiosError('Network Error', undefined, undefined, undefined, undefined);
        error.response = undefined;
        const result = mapApiError(error);
        expect(result.message).toContain('Network');
    });
    it('handles unknown error structure', () => {
        const error = new Error('Unknown error');
        const result = mapApiError(error);
        expect(result.message).toBeDefined();
    });
});
//# sourceMappingURL=api-errors.test.js.map