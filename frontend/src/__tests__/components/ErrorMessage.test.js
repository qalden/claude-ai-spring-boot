import { jsx as _jsx } from "react/jsx-runtime";
import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../utils';
import { ErrorMessage } from '@/components/common/ErrorMessage';
describe('ErrorMessage', () => {
    it('renders title and message', () => {
        const error = {
            title: 'Validation Error',
            message: 'Please check the form',
            fields: undefined,
        };
        renderWithProviders(_jsx(ErrorMessage, { error: error }));
        expect(screen.getByText('Validation Error')).toBeInTheDocument();
        expect(screen.getByText('Please check the form')).toBeInTheDocument();
    });
    it('displays field-level errors', () => {
        const error = {
            title: 'Validation Error',
            message: 'Form has errors',
            fields: {
                email: 'Invalid email format',
                firstName: 'First name is required',
            },
        };
        renderWithProviders(_jsx(ErrorMessage, { error: error }));
        expect(screen.getByText('Invalid email format')).toBeInTheDocument();
        expect(screen.getByText('First name is required')).toBeInTheDocument();
    });
    it('calls onDismiss when dismiss button is clicked', async () => {
        const user = userEvent.setup();
        const handleDismiss = vi.fn();
        const error = {
            title: 'Error',
            message: 'Something went wrong',
        };
        renderWithProviders(_jsx(ErrorMessage, { error: error, onDismiss: handleDismiss }));
        const dismissButton = screen.getByRole('button');
        await user.click(dismissButton);
        expect(handleDismiss).toHaveBeenCalledTimes(1);
    });
});
//# sourceMappingURL=ErrorMessage.test.js.map