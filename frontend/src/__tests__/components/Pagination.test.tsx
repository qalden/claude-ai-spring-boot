import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../utils';
import { Pagination } from '@/components/common/Pagination';

describe('Pagination', () => {
  it('renders pagination controls', () => {
    renderWithProviders(
      <Pagination
        page={0}
        totalPages={5}
        size={20}
        onPageChange={vi.fn()}
        onSizeChange={vi.fn()}
      />
    );
    expect(screen.getByRole('navigation', { name: /pagination/i })).toBeInTheDocument();
  });

  it('disables previous button on first page', () => {
    renderWithProviders(
      <Pagination
        page={0}
        totalPages={5}
        size={20}
        onPageChange={vi.fn()}
        onSizeChange={vi.fn()}
      />
    );
    const prevButton = screen.getByRole('button', { name: /previous/i });
    expect(prevButton).toBeDisabled();
  });

  it('enables previous button on non-first page', () => {
    renderWithProviders(
      <Pagination
        page={2}
        totalPages={5}
        size={20}
        onPageChange={vi.fn()}
        onSizeChange={vi.fn()}
      />
    );
    const prevButton = screen.getByRole('button', { name: /previous/i });
    expect(prevButton).not.toBeDisabled();
  });

  it('disables next button on last page', () => {
    renderWithProviders(
      <Pagination
        page={4}
        totalPages={5}
        size={20}
        onPageChange={vi.fn()}
        onSizeChange={vi.fn()}
      />
    );
    const nextButton = screen.getByRole('button', { name: /next/i });
    expect(nextButton).toBeDisabled();
  });

  it('calls onPageChange when next is clicked', async () => {
    const user = userEvent.setup();
    const handlePageChange = vi.fn();
    renderWithProviders(
      <Pagination
        page={0}
        totalPages={5}
        size={20}
        onPageChange={handlePageChange}
        onSizeChange={vi.fn()}
      />
    );
    await user.click(screen.getByRole('button', { name: /next/i }));
    expect(handlePageChange).toHaveBeenCalledWith(1);
  });

  it('calls onSizeChange when page size is changed', async () => {
    const user = userEvent.setup();
    const handleSizeChange = vi.fn();
    renderWithProviders(
      <Pagination
        page={0}
        totalPages={5}
        size={20}
        onPageChange={vi.fn()}
        onSizeChange={handleSizeChange}
      />
    );
    const select = screen.getByDisplayValue('20');
    await user.selectOptions(select, '50');
    expect(handleSizeChange).toHaveBeenCalledWith(50);
  });
});
