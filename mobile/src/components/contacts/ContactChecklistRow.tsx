import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Checkbox } from 'react-native-paper';
// @ts-ignore
import { Ionicons } from '@expo/vector-icons';
import { getAvatarColor, getInitials } from '../../utils/avatarColor';
import type { MappedContact } from '../../contacts-import/map';
import { theme } from '../../config/theme';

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
    ? theme.colors.surface
    : theme.colors.dangerLight;

  const borderColor = contact.hasEmail
    ? theme.colors.gray100
    : theme.colors.dangerSoft;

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
              color={theme.colors.danger}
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
    color: theme.colors.surface,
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
    color: theme.colors.textPrimary,
    marginBottom: 2,
  },
  email: {
    fontSize: 13,
    color: theme.colors.textSecondary,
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
    color: theme.colors.danger,
    fontWeight: '500',
  },
});
