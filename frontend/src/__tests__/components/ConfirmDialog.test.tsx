import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../utils';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';

describe('ConfirmDialog', () => {
  it('does not render when isOpen is false', () => {
    renderWithProviders(
      <ConfirmDialog
        isOpen={false}
        title="Confirm"
        description="Are you sure?"
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />
    );
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('renders when isOpen is true', () => {
    renderWithProviders(
      <ConfirmDialog
        isOpen={true}
        title="Confirm"
        description="Are you sure?"
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />
    );
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    expect(screen.getByText('Confirm')).toBeInTheDocument();
  });

  it('calls onConfirm when confirm button is clicked', async () => {
    const user = userEvent.setup();
    const handleConfirm = vi.fn();
    renderWithProviders(
      <ConfirmDialog
        isOpen={true}
        title="Confirm"
        description="Delete?"
        onConfirm={handleConfirm}
        onCancel={vi.fn()}
        confirmLabel="Delete"
      />
    );
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(handleConfirm).toHaveBeenCalledTimes(1);
  });

  it('calls onCancel when Escape key is pressed', async () => {
    const user = userEvent.setup();
    const handleCancel = vi.fn();
    renderWithProviders(
      <ConfirmDialog
        isOpen={true}
        title="Confirm"
        description="Delete?"
        onConfirm={vi.fn()}
        onCancel={handleCancel}
        confirmLabel="Delete"
      />
    );
    await user.keyboard('{Escape}');
    expect(handleCancel).toHaveBeenCalledTimes(1);
  });
});
