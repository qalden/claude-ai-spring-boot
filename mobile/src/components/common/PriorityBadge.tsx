import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { ReminderPriority } from '../../api/types';
import { theme } from '../../config/theme';

const PRIORITY_COLORS: Record<
  ReminderPriority,
  { bg: string; text: string }
> = {
  LOW: { bg: theme.colors.gray100, text: theme.colors.textSecondary },
  MEDIUM: { bg: theme.colors.warningSoft, text: theme.colors.warningDark },
  HIGH: { bg: theme.colors.dangerLight, text: theme.colors.danger },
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
