import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { ReminderStatus } from '../../api/types';

const STATUS_COLORS: Record<
  ReminderStatus,
  { bg: string; text: string }
> = {
  PENDING: { bg: '#DBEAFE', text: '#1D4ED8' },
  COMPLETED: { bg: '#DCFCE7', text: '#15803D' },
  CANCELLED: { bg: '#F3F4F6', text: '#6B7280' },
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
