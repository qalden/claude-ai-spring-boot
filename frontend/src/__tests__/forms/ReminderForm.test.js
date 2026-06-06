import { jsx as _jsx } from "react/jsx-runtime";
import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../utils';
import { ReminderForm } from '@/components/forms/ReminderForm';
vi.mock('@/api/hooks', () => ({
    usePersons: vi.fn(() => ({
        data: {
            content: [
                { id: 1, firstName: 'John', lastName: 'Doe' },
                { id: 2, firstName: 'Jane', lastName: 'Smith' },
            ],
            totalElements: 2,
        },
        isLoading: false,
        error: null,
    })),
}));
describe('ReminderForm', () => {
    const mockOnSubmit = vi.fn();
    it('renders form with required fields', () => {
        renderWithProviders(_jsx(ReminderForm, { onSubmit: mockOnSubmit }));
        expect(screen.getByLabelText(/title/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/remind at/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/contact/i)).toBeInTheDocument();
    });
    it('submits valid reminder data', async () => {
        const user = userEvent.setup();
        renderWithProviders(_jsx(ReminderForm, { onSubmit: mockOnSubmit }));
        const titleInput = screen.getByLabelText(/title/i);
        const remindAtInput = screen.getByLabelText(/remind at/i);
        const personSelect = screen.getByLabelText(/contact/i);
        const submitButton = screen.getByRole('button', { name: /save|submit/i });
        const futureDate = new Date();
        futureDate.setHours(futureDate.getHours() + 2);
        const dateString = futureDate.toISOString().slice(0, 16);
        await user.type(titleInput, 'Call John');
        await user.type(remindAtInput, dateString);
        await user.selectOptions(personSelect, '1');
        await user.click(submitButton);
        expect(mockOnSubmit).toHaveBeenCalledWith(expect.objectContaining({
            title: 'Call John',
            personId: 1,
        }));
    });
    it('hides status field when not editing', () => {
        renderWithProviders(_jsx(ReminderForm, { onSubmit: mockOnSubmit, isEditing: false }));
        expect(screen.queryByLabelText(/^status/i)).not.toBeInTheDocument();
    });
    it('disables submit button when isLoading is true', () => {
        renderWithProviders(_jsx(ReminderForm, { onSubmit: mockOnSubmit, isLoading: true }));
        const submitButton = screen.getByRole('button', { name: /save|submit|loading/i });
        expect(submitButton).toBeDisabled();
    });
});
//# sourceMappingURL=ReminderForm.test.js.map