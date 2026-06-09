import type { PersonRequest } from '../api/types';
import type { DeviceContact } from './read';

export interface MappedContact {
  raw: DeviceContact;
  mapped: Partial<PersonRequest>;
  hasEmail: boolean;
  index: number;
}

function extractEmailAndPhone(contact: DeviceContact) {
  return {
    email: contact.emails?.[0]?.email,
    phone: contact.phoneNumbers?.[0]?.number,
  };
}

export function mapContacts(
  contacts: DeviceContact[]
): MappedContact[] {
  return contacts.map((c, index) => {
    const { email, phone } = extractEmailAndPhone(c);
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
