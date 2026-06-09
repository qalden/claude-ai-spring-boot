import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Checkbox } from 'react-native-paper';
// @ts-ignore
import { Ionicons } from '@expo/vector-icons';
import { getAvatarColor, getInitials } from '../../utils/avatarColor';
import type { MappedContact } from '../../contacts-import/map';

interface Props {
  contact: MappedContact;
  selected: boolean;
  onToggle: () => void;
}

export function ContactChecklistRow({
  contact,
  selected,
  onToggle,
}: Props) {
  const avatarBgColor = getAvatarColor(
    `${contact.raw.firstName ?? ''} ${contact.raw.lastName ?? ''}`
  );
  const initials = getInitials(
    contact.raw.firstName ?? '',
    contact.raw.lastName ?? ''
  );

  const backgroundColor = contact.hasEmail
    ? '#FFFFFF'
    : '#FEF2F2';

  const borderColor = contact.hasEmail
    ? '#F3F4F6'
    : '#FECACA';

  return (
    <TouchableOpacity
      style={[
        styles.row,
        {
          backgroundColor,
          borderBottomColor: borderColor,
        },
      ]}
      onPress={onToggle}
      activeOpacity={0.7}
    >
      <Checkbox
        status={selected ? 'checked' : 'unchecked'}
        onPress={onToggle}
      />

      <View style={[styles.avatar, { backgroundColor: avatarBgColor }]}>
        <Text style={styles.initials}>{initials}</Text>
      </View>

      <View style={styles.info}>
        <Text style={styles.name}>
          {contact.raw.firstName} {contact.raw.lastName}
        </Text>
        {contact.hasEmail ? (
          <Text style={styles.email}>{contact.mapped.email}</Text>
        ) : (
          <View style={styles.noEmailContainer}>
            <Ionicons
              name="warning"
              size={14}
              color="#DC2626"
              style={styles.warningIcon}
            />
            <Text style={styles.noEmail}>No email provided</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    padding: 12,
    borderBottomWidth: 1,
    alignItems: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  initials: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  info: {
    marginLeft: 12,
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  email: {
    fontSize: 13,
    color: '#6B7280',
  },
  noEmailContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  warningIcon: {
    marginRight: 4,
  },
  noEmail: {
    fontSize: 13,
    color: '#DC2626',
    fontWeight: '500',
  },
});
