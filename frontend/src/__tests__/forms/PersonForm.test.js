import { jsx as _jsx } from "react/jsx-runtime";
import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../utils';
import { PersonForm } from '@/components/forms/PersonForm';
describe('PersonForm', () => {
    const mockOnSubmit = vi.fn();
    it('renders form with required fields', () => {
        renderWithProviders(_jsx(PersonForm, { onSubmit: mockOnSubmit }));
        expect(screen.getByLabelText(/first name/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/last name/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    });
    it('submits valid person data', async () => {
        const user = userEvent.setup();
        renderWithProviders(_jsx(PersonForm, { onSubmit: mockOnSubmit }));
        const firstNameInput = screen.getByLabelText(/first name/i);
        const lastNameInput = screen.getByLabelText(/last name/i);
        const emailInput = screen.getByLabelText(/email/i);
        const submitButton = screen.getByRole('button', { name: /save|submit/i });
        await user.type(firstNameInput, 'John');
        await user.type(lastNameInput, 'Doe');
        await user.type(emailInput, 'john@example.com');
        await user.click(submitButton);
        expect(mockOnSubmit).toHaveBeenCalledWith(expect.objectContaining({
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
        }));
    });
    it('pre-fills form with initial data', () => {
        const initialData = {
            firstName: 'Jane',
            lastName: 'Smith',
            email: 'jane@example.com',
        };
        renderWithProviders(_jsx(PersonForm, { initialData: initialData, onSubmit: mockOnSubmit }));
        expect(screen.getByDisplayValue('Jane')).toBeInTheDocument();
        expect(screen.getByDisplayValue('Smith')).toBeInTheDocument();
        expect(screen.getByDisplayValue('jane@example.com')).toBeInTheDocument();
    });
    it('disables submit button when isLoading is true', () => {
        renderWithProviders(_jsx(PersonForm, { onSubmit: mockOnSubmit, isLoading: true }));
        const submitButton = screen.getByRole('button', { name: /save|submit|loading/i });
        expect(submitButton).toBeDisabled();
    });
});
//# sourceMappingURL=PersonForm.test.js.map