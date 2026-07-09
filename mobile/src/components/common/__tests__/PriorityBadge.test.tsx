import React from 'react';
import { render } from '@testing-library/react-native';
import { PriorityBadge } from '../PriorityBadge';
import { theme } from '../../../config/theme';

describe('PriorityBadge', () => {
  it('renders the priority label as text', async () => {
    const { getByText } = await render(<PriorityBadge priority="LOW" />);
    expect(getByText('LOW')).toBeTruthy();
  });

  it('maps LOW to neutral theme tokens', async () => {
    const { getByText } = await render(<PriorityBadge priority="LOW" />);
    const label = getByText('LOW');
    expect(label).toHaveStyle({ color: theme.colors.textSecondary });
    expect(label.parent).toHaveStyle({ backgroundColor: theme.colors.gray100 });
  });

  it('maps MEDIUM to warning theme tokens', async () => {
    const { getByText } = await render(<PriorityBadge priority="MEDIUM" />);
    const label = getByText('MEDIUM');
    expect(label).toHaveStyle({ color: theme.colors.warningDark });
    expect(label.parent).toHaveStyle({ backgroundColor: theme.colors.warningSoft });
  });

  it('maps HIGH to danger theme tokens', async () => {
    const { getByText } = await render(<PriorityBadge priority="HIGH" />);
    const label = getByText('HIGH');
    expect(label).toHaveStyle({ color: theme.colors.danger });
    expect(label.parent).toHaveStyle({ backgroundColor: theme.colors.dangerLight });
  });
});
