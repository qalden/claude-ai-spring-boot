import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../utils';
import { StatusBadge, PriorityBadge } from '@/components/common/Badge';

describe('StatusBadge', () => {
  it('renders PENDING status', () => {
    renderWithProviders(<StatusBadge status="PENDING" />);
    expect(screen.getByText('Pending')).toBeInTheDocument();
  });

  it('renders COMPLETED status', () => {
    renderWithProviders(<StatusBadge status="COMPLETED" />);
    expect(screen.getByText('Completed')).toBeInTheDocument();
  });

  it('renders CANCELLED status', () => {
    renderWithProviders(<StatusBadge status="CANCELLED" />);
    expect(screen.getByText('Cancelled')).toBeInTheDocument();
  });
});

describe('PriorityBadge', () => {
  it('renders LOW priority', () => {
    renderWithProviders(<PriorityBadge priority="LOW" />);
    expect(screen.getByText('Low')).toBeInTheDocument();
  });

  it('renders MEDIUM priority', () => {
    renderWithProviders(<PriorityBadge priority="MEDIUM" />);
    expect(screen.getByText('Medium')).toBeInTheDocument();
  });

  it('renders HIGH priority', () => {
    renderWithProviders(<PriorityBadge priority="HIGH" />);
    expect(screen.getByText('High')).toBeInTheDocument();
  });
});
