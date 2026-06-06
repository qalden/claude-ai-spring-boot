import { describe, it, expect } from 'vitest';
import { PersonFormSchema, ReminderFormSchema } from '@/lib/validation';
describe('PersonFormSchema', () => {
    it('validates valid person data', () => {
        const data = {
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
            phone: '+255714123456',
            birthDate: '1990-01-15',
            gender: 'MALE',
            street: '123 Main St',
            city: 'Dar es Salaam',
            country: 'TZ',
            zipCode: '12345',
        };
        const result = PersonFormSchema.safeParse(data);
        expect(result.success).toBe(true);
    });
    it('rejects missing firstName', () => {
        const data = {
            lastName: 'Doe',
            email: 'john@example.com',
        };
        const result = PersonFormSchema.safeParse(data);
        expect(result.success).toBe(false);
    });
    it('rejects invalid email', () => {
        const data = {
            firstName: 'John',
            lastName: 'Doe',
            email: 'not-an-email',
        };
        const result = PersonFormSchema.safeParse(data);
        expect(result.success).toBe(false);
    });
    it('rejects country code that is not exactly 2 uppercase letters', () => {
        const result1 = PersonFormSchema.safeParse({
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
            country: 'USA',
        });
        expect(result1.success).toBe(false);
        const result2 = PersonFormSchema.safeParse({
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
            country: 'tz',
        });
        expect(result2.success).toBe(false);
    });
    it('rejects zipCode with invalid format', () => {
        const result = PersonFormSchema.safeParse({
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
            zipCode: 'ABC12',
        });
        expect(result.success).toBe(false);
    });
    it('validates minimal required data', () => {
        const data = {
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
        };
        const result = PersonFormSchema.safeParse(data);
        expect(result.success).toBe(true);
    });
});
describe('ReminderFormSchema', () => {
    it('validates valid reminder data', () => {
        const futureDate = new Date();
        futureDate.setHours(futureDate.getHours() + 2);
        const isoString = futureDate.toISOString().slice(0, 19);
        const data = {
            title: 'Call John',
            description: 'Discuss project details',
            remindAt: isoString,
            priority: 'HIGH',
            personId: 1,
        };
        const result = ReminderFormSchema.safeParse(data);
        expect(result.success).toBe(true);
    });
    it('rejects missing title', () => {
        const futureDate = new Date();
        futureDate.setHours(futureDate.getHours() + 2);
        const data = {
            remindAt: futureDate.toISOString().slice(0, 19),
            personId: 1,
        };
        const result = ReminderFormSchema.safeParse(data);
        expect(result.success).toBe(false);
    });
    it('rejects past remindAt datetime', () => {
        const pastDate = new Date();
        pastDate.setHours(pastDate.getHours() - 2);
        const data = {
            title: 'Past reminder',
            remindAt: pastDate.toISOString().slice(0, 19),
            personId: 1,
        };
        const result = ReminderFormSchema.safeParse(data);
        expect(result.success).toBe(false);
    });
    it('rejects non-positive personId', () => {
        const futureDate = new Date();
        futureDate.setHours(futureDate.getHours() + 2);
        const data = {
            title: 'Reminder',
            remindAt: futureDate.toISOString().slice(0, 19),
            personId: 0,
        };
        const result = ReminderFormSchema.safeParse(data);
        expect(result.success).toBe(false);
    });
    it('allows optional priority', () => {
        const futureDate = new Date();
        futureDate.setHours(futureDate.getHours() + 2);
        const data = {
            title: 'Reminder',
            remindAt: futureDate.toISOString().slice(0, 19),
            personId: 1,
        };
        const result = ReminderFormSchema.safeParse(data);
        expect(result.success).toBe(true);
    });
});
//# sourceMappingURL=validation.test.js.map