import * as Contacts from 'expo-contacts';

export interface DeviceContact {
  id: string;
  firstName?: string;
  lastName?: string;
  emails?: Contacts.Email[];
  phoneNumbers?: Contacts.PhoneNumber[];
}

export async function readDeviceContacts(): Promise<DeviceContact[]> {
  const { status } = await Contacts.requestPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Contacts permission denied');
  }

  const { data } = await Contacts.getContactsAsync({
    fields: [
      Contacts.Fields.FirstName,
      Contacts.Fields.LastName,
      Contacts.Fields.Emails,
      Contacts.Fields.PhoneNumbers,
    ],
  });

  return data.map((c) => ({
    id: c.id,
    firstName: c.firstName,
    lastName: c.lastName,
    emails: c.emails,
    phoneNumbers: c.phoneNumbers,
  }));
}
