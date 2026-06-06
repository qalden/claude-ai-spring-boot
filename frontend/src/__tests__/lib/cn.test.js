import { describe, it, expect } from 'vitest';
import { cn } from '@/lib/cn';
describe('cn', () => {
    it('merges class strings', () => {
        expect(cn('px-2', 'py-3')).toBe('px-2 py-3');
    });
    it('merges conditional classes', () => {
        expect(cn('px-2', true && 'py-3', false && 'py-4')).toBe('px-2 py-3');
    });
    it('removes duplicates with tailwind-merge', () => {
        expect(cn('px-2', 'px-4')).toBe('px-4');
    });
    it('deduplicates conflicting tailwind classes', () => {
        expect(cn('text-red-500', 'text-blue-500')).toBe('text-blue-500');
    });
    it('handles empty strings', () => {
        expect(cn('', 'px-2', '')).toBe('px-2');
    });
    it('handles arrays', () => {
        expect(cn(['px-2', 'py-3'], 'text-sm')).toBe('px-2 py-3 text-sm');
    });
    it('handles undefined and null', () => {
        expect(cn('px-2', undefined, null, 'py-3')).toBe('px-2 py-3');
    });
});
//# sourceMappingURL=cn.test.js.map