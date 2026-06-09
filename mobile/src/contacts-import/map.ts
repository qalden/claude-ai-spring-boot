import type { PersonRequest } from '../api/types';
import type { DeviceContact } from './read';

export interface MappedContact {
  raw: DeviceContact;
  mapped: Partial<PersonRequest>;
  hasEmail: boolean;
  index: number;
}

export function mapContacts(
  contacts: DeviceContact[]
): MappedContact[] {
  return contacts.map((c, index) => {
    const email = c.emails?.[0]?.email;
    const phone = c.phoneNumbers?.[0]?.number;
    return {
      raw: c,
      index,
      hasEmail: !!email,
      mapped: {
        firstName: c.firstName ?? '',
        lastName: c.lastName ?? '',
        email: email ?? '',
        phone,
      },
    };
  });
}
