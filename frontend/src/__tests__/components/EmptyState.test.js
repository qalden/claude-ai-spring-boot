import { jsx as _jsx } from "react/jsx-runtime";
import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../utils';
import { EmptyState } from '@/components/common/EmptyState';
describe('EmptyState', () => {
    it('renders title and description', () => {
        renderWithProviders(_jsx(EmptyState, { icon: "\uD83C\uDFAF", title: "No items", description: "Create one to get started" }));
        expect(screen.getByText('No items')).toBeInTheDocument();
        expect(screen.getByText('Create one to get started')).toBeInTheDocument();
    });
    it('renders emoji icon', () => {
        renderWithProviders(_jsx(EmptyState, { icon: "\uD83C\uDFAF", title: "No items", description: "Create one to get started" }));
        expect(screen.getByText('🎯')).toBeInTheDocument();
    });
    it('renders action button when action is provided', () => {
        renderWithProviders(_jsx(EmptyState, { icon: "\uD83C\uDFAF", title: "No items", description: "Create one to get started", action: {
                label: 'Create Item',
                onClick: vi.fn(),
            } }));
        expect(screen.getByRole('button', { name: 'Create Item' })).toBeInTheDocument();
    });
    it('calls onClick when action button is clicked', async () => {
        const user = userEvent.setup();
        const handleClick = vi.fn();
        renderWithProviders(_jsx(EmptyState, { icon: "\uD83C\uDFAF", title: "No items", description: "Create one to get started", action: {
                label: 'Create Item',
                onClick: handleClick,
            } }));
        await user.click(screen.getByRole('button', { name: 'Create Item' }));
        expect(handleClick).toHaveBeenCalledTimes(1);
    });
});
//# sourceMappingURL=EmptyState.test.js.map