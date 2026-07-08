import React, { useMemo, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { Button } from 'react-native-paper';
// @ts-ignore
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useReminders } from '../../api/hooks/useReminders';
import { usePersons } from '../../api/hooks/usePersons';
import { formatRemindAt } from '../../utils/datetime';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import type { ReminderResponse } from '../../api/types';
import { theme } from '../../config/theme';

type DashboardScreenProps = NativeStackScreenProps<any, 'Dashboard'>;

export function DashboardScreen({ navigation }: DashboardScreenProps) {
  const {
    data: remindersData,
    isLoading: remindersLoading,
    isRefetching: remindersRefetching,
    refetch: refetchReminders,
  } = useReminders();

  const {
    data: personsData,
    isLoading: personsLoading,
    isRefetching: personsRefetching,
    refetch: refetchPersons,
  } = usePersons();

  const stats = useMemo(() => {
    const reminders = remindersData?.pages.flatMap((p) => p.content) ?? [];
    const persons = personsData?.pages.flatMap((p) => p.content) ?? [];

    const totalContacts = persons.length;
    const totalReminders = reminders.length;
    const pendingReminders = reminders.filter(
      (r) => r.status === 'PENDING'
    ).length;
    const completedReminders = reminders.filter(
      (r) => r.status === 'COMPLETED'
    ).length;

    return {
      totalContacts,
      totalReminders,
      pendingReminders,
      completedReminders,
    };
  }, [remindersData, personsData]);

  const recentReminders = useMemo(
    () => (remindersData?.pages[0]?.content ?? []).slice(0, 5),
    [remindersData]
  );

  const handleRefresh = useCallback(() => {
    refetchReminders();
    refetchPersons();
  }, [refetchReminders, refetchPersons]);

  const isRefreshing = remindersRefetching || personsRefetching;

  const renderStatBox = (label: string, value: number) => (
    <View style={styles.statBox}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );

  const renderReminderItem = ({ item }: { item: ReminderResponse }) => (
    <TouchableOpacity
      style={styles.reminderRow}
      onPress={() => navigation.navigate('Reminders', {
        screen: 'ReminderDetail',
        params: { id: item.id },
      })}
      activeOpacity={0.7}
    >
      <View style={styles.reminderInfo}>
        <Text style={styles.reminderTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.reminderTime}>
          {formatRemindAt(item.remindAt)}
        </Text>
        <Text style={styles.reminderPerson}>
          {item.person.firstName} {item.person.lastName}
        </Text>
      </View>
      <View style={styles.reminderRight}>
        <PriorityBadge priority={item.priority} />
      </View>
    </TouchableOpacity>
  );

  if (remindersLoading || personsLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={[{ key: 'stats' as const }, ...recentReminders.map((r) => ({ ...r, key: undefined }))]}
        renderItem={({ item }) => {
          if ('key' in item && item.key === 'stats') {
            return (
              <View style={styles.content}>
                <View style={styles.statsGrid}>
                  <View style={styles.statsRow}>
                    {renderStatBox('Contacts', stats.totalContacts)}
                    {renderStatBox('Reminders', stats.totalReminders)}
                  </View>
                  <View style={styles.statsRow}>
                    {renderStatBox('Pending', stats.pendingReminders)}
                    {renderStatBox('Completed', stats.completedReminders)}
                  </View>
                </View>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Recent Reminders</Text>
                </View>
              </View>
            );
          }
          return renderReminderItem({ item: item as ReminderResponse });
        }}
        keyExtractor={(item) =>
          'key' in item && item.key === 'stats' ? 'stats' : (item as ReminderResponse).id.toString()
        }
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
          />
        }
        ListEmptyComponent={
          recentReminders.length === 0 && !remindersLoading ? (
            <View style={styles.emptyReminders}>
              <Ionicons name="checkmark-circle" size={48} color={theme.colors.neutral} />
              <Text style={styles.emptyText}>No reminders yet</Text>
            </View>
          ) : null
        }
        ListFooterComponent={
          <View style={styles.actions}>
            <Button
              mode="contained"
              icon="plus"
              onPress={() =>
                navigation.navigate('Contacts', {
                  screen: 'ContactCreate',
                })
              }
              style={styles.actionButton}
            >
              New Contact
            </Button>
            <Button
              mode="contained"
              icon="bell-plus"
              onPress={() =>
                navigation.navigate('Reminders', {
                  screen: 'ReminderCreate',
                })
              }
              style={styles.actionButton}
            >
              New Reminder
            </Button>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.surface,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  statsGrid: {
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  statBox: {
    flex: 1,
    marginHorizontal: 6,
    backgroundColor: theme.colors.gray100,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  section: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.textPrimary,
  },
  reminderRow: {
    flexDirection: 'row',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray100,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reminderInfo: {
    flex: 1,
    marginRight: 12,
  },
  reminderTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    marginBottom: 4,
  },
  reminderTime: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    marginBottom: 2,
  },
  reminderPerson: {
    fontSize: 12,
    color: theme.colors.textTertiary,
  },
  reminderRight: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyReminders: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    fontSize: 14,
    color: theme.colors.textTertiary,
    marginTop: 8,
  },
  actions: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  actionButton: {
    flex: 1,
  },
});
