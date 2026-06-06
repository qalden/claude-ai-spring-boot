import { describe, it, expect } from 'vitest';
import { formatDate, formatDateTime, toISODateTimeLocal, toISODate } from '@/lib/datetime';
describe('datetime utilities', () => {
    describe('formatDate', () => {
        it('formats ISO date string', () => {
            expect(formatDate('2026-06-04')).toBe('Jun 4, 2026');
        });
        it('formats ISO datetime string (extracts date part)', () => {
            expect(formatDate('2026-06-04T14:30:00')).toBe('Jun 4, 2026');
        });
        it('handles edge date', () => {
            expect(formatDate('1999-12-31')).toBe('Dec 31, 1999');
        });
    });
    describe('formatDateTime', () => {
        it('formats ISO datetime string', () => {
            const result = formatDateTime('2026-06-04T14:30:00');
            expect(result).toContain('Jun 4, 2026');
            expect(result).toContain('2:30');
        });
        it('includes time', () => {
            const result = formatDateTime('2026-06-04T09:15:00');
            expect(result).toContain('9:15');
        });
    });
    describe('toISODateTimeLocal', () => {
        it('converts Date to ISO datetime-local format (no timezone)', () => {
            const date = new Date('2026-06-04T14:30:00Z');
            const result = toISODateTimeLocal(date);
            expect(result).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/);
            expect(result).not.toContain('Z');
        });
        it('handles midnight', () => {
            const date = new Date('2026-06-04T00:00:00Z');
            const result = toISODateTimeLocal(date);
            expect(result).toMatch(/T00:00:00$/);
        });
    });
    describe('toISODate', () => {
        it('converts Date to ISO date format (YYYY-MM-DD)', () => {
            const date = new Date('2026-06-04T14:30:00Z');
            const result = toISODate(date);
            expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        });
    });
});
//# sourceMappingURL=datetime.test.js.map