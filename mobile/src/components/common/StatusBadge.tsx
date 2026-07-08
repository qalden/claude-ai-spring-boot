import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { ReminderStatus } from '../../api/types';
import { theme } from '../../config/theme';

const STATUS_COLORS: Record<
  ReminderStatus,
  { bg: string; text: string }
> = {
  PENDING: { bg: theme.colors.infoLight, text: theme.colors.infoDark },
  COMPLETED: { bg: theme.colors.successLight, text: theme.colors.successDark },
  CANCELLED: { bg: theme.colors.gray100, text: theme.colors.textSecondary },
};

export function StatusBadge({ status }: { status: ReminderStatus }) {
  const colors = STATUS_COLORS[status];
  return (
    <View style={[styles.badge, { backgroundColor: colors.bg }]}>
      <Text style={[styles.text, { color: colors.text }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12 },
  text: { fontSize: 12, fontWeight: '600' },
});
