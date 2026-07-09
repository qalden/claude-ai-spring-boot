import React from 'react';
import { render } from '@testing-library/react-native';
import { StatusBadge } from '../StatusBadge';
import { theme } from '../../../config/theme';

describe('StatusBadge', () => {
  it('renders the status label as text', async () => {
    const { getByText } = await render(<StatusBadge status="PENDING" />);
    expect(getByText('PENDING')).toBeTruthy();
  });

  it('maps PENDING to info theme tokens', async () => {
    const { getByText } = await render(<StatusBadge status="PENDING" />);
    const label = getByText('PENDING');
    expect(label).toHaveStyle({ color: theme.colors.infoDark });
    expect(label.parent).toHaveStyle({ backgroundColor: theme.colors.infoLight });
  });

  it('maps COMPLETED to success theme tokens', async () => {
    const { getByText } = await render(<StatusBadge status="COMPLETED" />);
    const label = getByText('COMPLETED');
    expect(label).toHaveStyle({ color: theme.colors.successDark });
    expect(label.parent).toHaveStyle({ backgroundColor: theme.colors.successLight });
  });

  it('maps CANCELLED to neutral theme tokens', async () => {
    const { getByText } = await render(<StatusBadge status="CANCELLED" />);
    const label = getByText('CANCELLED');
    expect(label).toHaveStyle({ color: theme.colors.textSecondary });
    expect(label.parent).toHaveStyle({ backgroundColor: theme.colors.gray100 });
  });
});
