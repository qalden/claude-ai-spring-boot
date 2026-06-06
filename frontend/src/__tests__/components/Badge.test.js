import { jsx as _jsx } from "react/jsx-runtime";
import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../utils';
import { StatusBadge, PriorityBadge } from '@/components/common/Badge';
describe('StatusBadge', () => {
    it('renders PENDING status', () => {
        renderWithProviders(_jsx(StatusBadge, { status: "PENDING" }));
        expect(screen.getByText('Pending')).toBeInTheDocument();
    });
    it('renders COMPLETED status', () => {
        renderWithProviders(_jsx(StatusBadge, { status: "COMPLETED" }));
        expect(screen.getByText('Completed')).toBeInTheDocument();
    });
    it('renders CANCELLED status', () => {
        renderWithProviders(_jsx(StatusBadge, { status: "CANCELLED" }));
        expect(screen.getByText('Cancelled')).toBeInTheDocument();
    });
});
describe('PriorityBadge', () => {
    it('renders LOW priority', () => {
        renderWithProviders(_jsx(PriorityBadge, { priority: "LOW" }));
        expect(screen.getByText('Low')).toBeInTheDocument();
    });
    it('renders MEDIUM priority', () => {
        renderWithProviders(_jsx(PriorityBadge, { priority: "MEDIUM" }));
        expect(screen.getByText('Medium')).toBeInTheDocument();
    });
    it('renders HIGH priority', () => {
        renderWithProviders(_jsx(PriorityBadge, { priority: "HIGH" }));
        expect(screen.getByText('High')).toBeInTheDocument();
    });
});
//# sourceMappingURL=Badge.test.js.map