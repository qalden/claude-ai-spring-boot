import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ContactChecklistRow } from '../ContactChecklistRow';
import { theme } from '../../../config/theme';
import type { MappedContact } from '../../../contacts-import/map';

function makeContact(overrides: Partial<MappedContact> = {}): MappedContact {
  return {
    raw: { id: '1', firstName: 'Ada', lastName: 'Lovelace' },
    mapped: { email: 'ada@example.com' },
    hasEmail: true,
    index: 0,
    ...overrides,
  };
}

describe('ContactChecklistRow', () => {
  it('renders the contact name', async () => {
    const { getByText } = await render(
      <ContactChecklistRow contact={makeContact()} selected={false} onToggle={jest.fn()} />
    );
    expect(getByText('Ada Lovelace')).toBeTruthy();
  });

  it('shows the email and neutral surface tokens when hasEmail is true', async () => {
    const { getByText, queryByText } = await render(
      <ContactChecklistRow contact={makeContact()} selected={false} onToggle={jest.fn()} />
    );
    expect(getByText('ada@example.com')).toBeTruthy();
    expect(queryByText('No email provided')).toBeNull();

    const row = getByText('Ada Lovelace').parent?.parent;
    expect(row).toHaveStyle({
      backgroundColor: theme.colors.surface,
      borderBottomColor: theme.colors.gray100,
    });
  });

  it('shows the warning and danger tokens when hasEmail is false', async () => {
    const contact = makeContact({ hasEmail: false, mapped: {} });
    const { getByText } = await render(
      <ContactChecklistRow contact={contact} selected={false} onToggle={jest.fn()} />
    );
    expect(getByText('No email provided')).toBeTruthy();

    const warning = getByText('No email provided');
    expect(warning).toHaveStyle({ color: theme.colors.danger });

    const row = getByText('Ada Lovelace').parent?.parent;
    expect(row).toHaveStyle({
      backgroundColor: theme.colors.dangerLight,
      borderBottomColor: theme.colors.dangerSoft,
    });
  });

  it('fires onToggle when the row is pressed', async () => {
    const onToggle = jest.fn();
    const { getByText } = await render(
      <ContactChecklistRow contact={makeContact()} selected={false} onToggle={onToggle} />
    );
    fireEvent.press(getByText('Ada Lovelace'));
    expect(onToggle).toHaveBeenCalledTimes(1);
  });
});
