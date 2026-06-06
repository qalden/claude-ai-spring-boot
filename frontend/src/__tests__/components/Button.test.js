import { jsx as _jsx } from "react/jsx-runtime";
import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../utils';
import { Button } from '@/components/common/Button';
describe('Button', () => {
    it('renders button with text', () => {
        renderWithProviders(_jsx(Button, { children: "Click me" }));
        expect(screen.getByRole('button', { name: 'Click me' })).toBeInTheDocument();
    });
    it('renders primary variant by default', () => {
        const { container } = renderWithProviders(_jsx(Button, { children: "Primary" }));
        const button = screen.getByRole('button');
        expect(button.className).toContain('bg-primary-600');
    });
    it('disables button when disabled prop is true', () => {
        renderWithProviders(_jsx(Button, { disabled: true, children: "Disabled" }));
        expect(screen.getByRole('button')).toBeDisabled();
    });
    it('calls onClick handler when clicked', async () => {
        const handleClick = vi.fn();
        renderWithProviders(_jsx(Button, { onClick: handleClick, children: "Click" }));
        screen.getByRole('button').click();
        expect(handleClick).toHaveBeenCalledTimes(1);
    });
    it('disables button when isLoading is true', () => {
        renderWithProviders(_jsx(Button, { isLoading: true, children: "Loading" }));
        expect(screen.getByRole('button')).toBeDisabled();
    });
});
//# sourceMappingURL=Button.test.js.map