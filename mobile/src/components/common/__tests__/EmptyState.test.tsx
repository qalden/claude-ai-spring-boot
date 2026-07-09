import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { EmptyState } from '../EmptyState';

describe('EmptyState', () => {
  it('renders the title and description', async () => {
    const { getByText } = await render(
      <EmptyState icon="alert" title="Nothing here" description="Try again later" />
    );
    expect(getByText('Nothing here')).toBeTruthy();
    expect(getByText('Try again later')).toBeTruthy();
  });

  it('shows the CTA button when both ctaLabel and onCta are provided', async () => {
    const onCta = jest.fn();
    const { getByText } = await render(
      <EmptyState
        icon="alert"
        title="Empty"
        description="No items"
        ctaLabel="Add one"
        onCta={onCta}
      />
    );
    expect(getByText('Add one')).toBeTruthy();
  });

  it('fires onCta when the button is pressed', async () => {
    const onCta = jest.fn();
    const { getByText } = await render(
      <EmptyState
        icon="alert"
        title="Empty"
        description="No items"
        ctaLabel="Add one"
        onCta={onCta}
      />
    );
    fireEvent.press(getByText('Add one'));
    expect(onCta).toHaveBeenCalledTimes(1);
  });

  it('hides the CTA button when ctaLabel is omitted', async () => {
    const { queryByText } = await render(
      <EmptyState
        icon="alert"
        title="Empty"
        description="No items"
        onCta={jest.fn()}
      />
    );
    expect(queryByText('Add one')).toBeNull();
  });

  it('hides the CTA button when onCta is omitted', async () => {
    const { queryByText } = await render(
      <EmptyState
        icon="alert"
        title="Empty"
        description="No items"
        ctaLabel="Add one"
      />
    );
    expect(queryByText('Add one')).toBeNull();
  });
});
