import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { ReminderPriority } from '../../api/types';

const PRIORITY_COLORS: Record<
  ReminderPriority,
  { bg: string; text: string }
> = {
  LOW: { bg: '#F3F4F6', text: '#6B7280' },
  MEDIUM: { bg: '#FEF3C7', text: '#D97706' },
  HIGH: { bg: '#FEE2E2', text: '#DC2626' },
};

export function PriorityBadge({ priority }: { priority: ReminderPriority }) {
  const colors = PRIORITY_COLORS[priority];
  return (
    <View style={[styles.badge, { backgroundColor: colors.bg }]}>
      <Text style={[styles.text, { color: colors.text }]}>{priority}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12 },
  text: { fontSize: 12, fontWeight: '600' },
});
