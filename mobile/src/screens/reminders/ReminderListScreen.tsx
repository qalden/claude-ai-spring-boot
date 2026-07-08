import React, { useState, useCallback, useMemo } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { FAB, Chip } from 'react-native-paper';
// @ts-ignore
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useReminders } from '../../api/hooks/useReminders';
import { OfflineBanner } from '../../components/common/OfflineBanner';
import { EmptyState } from '../../components/common/EmptyState';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { StatusBadge } from '../../components/common/StatusBadge';
import { getAvatarColor, getInitials } from '../../utils/avatarColor';
import { formatRemindAt, isOverdue } from '../../utils/datetime';
import type { ReminderResponse, ReminderStatus } from '../../api/types';
import { theme } from '../../config/theme';

type ReminderListScreenProps = NativeStackScreenProps<any, 'ReminderList'>;

const FILTER_CHIPS: Array<{ label: string; value: ReminderStatus | 'ALL' }> = [
  { label: 'All', value: 'ALL' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Completed', value: 'COMPLETED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

export function ReminderListScreen({
  navigation,
}: ReminderListScreenProps) {
  const [filter, setFilter] = useState<ReminderStatus | 'ALL'>('ALL');

  const {
    data,
    isLoading,
    isRefetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useReminders(filter === 'ALL' ? undefined : { status: filter });

  const reminders = useMemo(
    () => data?.pages.flatMap((p) => p.content) ?? [],
    [data]
  );

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const renderItem = ({ item }: { item: ReminderResponse }) => {
    const avatarBgColor = getAvatarColor(
      `${item.person.firstName} ${item.person.lastName}`
    );
    const initials = getInitials(item.person.firstName, item.person.lastName);
    const overdue = isOverdue(item.remindAt, item.status);

    return (
      <TouchableOpacity
        style={styles.row}
        onPress={() =>
          navigation.navigate('ReminderDetail', { id: item.id })
        }
        activeOpacity={0.7}
      >
        {overdue && (
          <View style={styles.overdueIndicator}>
            <Text style={styles.overdueText}>OVERDUE</Text>
          </View>
        )}
        <View style={styles.content}>
          <Text style={styles.title}>{item.title}</Text>
          {item.description && (
            <Text style={styles.description} numberOfLines={2}>
              {item.description}
            </Text>
          )}
          <View style={styles.metadata}>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('ContactDetail', {
                  id: item.person.id,
                })
              }
              style={styles.contactInfo}
              activeOpacity={0.7}
            >
              <View
                style={[styles.avatar, { backgroundColor: avatarBgColor }]}
              >
                <Text style={styles.initials}>{initials}</Text>
              </View>
              <Text style={styles.contactName}>
                {item.person.firstName} {item.person.lastName}
              </Text>
            </TouchableOpacity>
            <Text style={styles.reminderTime}>
              {formatRemindAt(item.remindAt)}
            </Text>
          </View>
        </View>
        <View style={styles.badges}>
          <PriorityBadge priority={item.priority} />
          <StatusBadge status={item.status} />
        </View>
      </TouchableOpacity>
    );
  };

  const renderFooter = () => {
    if (!isFetchingNextPage) return null;
    return (
      <View style={styles.loadMoreContainer}>
        <ActivityIndicator size="small" color={theme.colors.primary} />
        <Text style={styles.loadMore}>Loading more...</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <OfflineBanner />
      <View style={styles.filterContainer}>
        {FILTER_CHIPS.map((chip) => (
          <Chip
            key={chip.value}
            selected={filter === chip.value}
            onPress={() => setFilter(chip.value)}
            style={styles.chip}
            mode={filter === chip.value ? 'flat' : 'outlined'}
          >
            {chip.label}
          </Chip>
        ))}
      </View>

      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : reminders.length === 0 ? (
        <EmptyState
          icon="notifications"
          title="No reminders yet"
          description="Create a reminder to get started"
          ctaLabel="Create reminder"
          onCta={() => navigation.navigate('ReminderCreate')}
        />
      ) : (
        <FlatList
          data={reminders}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.3}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => refetch()}
            />
          }
          ListFooterComponent={renderFooter}
          scrollEnabled
        />
      )}

      <FAB
        icon="plus"
        onPress={() => navigation.navigate('ReminderCreate')}
        style={styles.fab}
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
  filterContainer: {
    flexDirection: 'row',
    padding: 12,
    gap: 8,
    flexWrap: 'wrap',
  },
  chip: {
    marginRight: 0,
  },
  row: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray100,
  },
  overdueIndicator: {
    marginBottom: 4,
  },
  overdueText: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.danger,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 8,
  },
  metadata: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    justifyContent: 'space-between',
  },
  contactInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  initials: {
    color: theme.colors.surface,
    fontWeight: '700',
    fontSize: 12,
  },
  contactName: {
    fontSize: 13,
    color: theme.colors.gray600,
    fontWeight: '500',
  },
  reminderTime: {
    fontSize: 12,
    color: theme.colors.textTertiary,
  },
  badges: {
    flexDirection: 'row',
    gap: 8,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
  },
  loadMoreContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
  },
  loadMore: {
    textAlign: 'center',
    padding: 12,
    color: theme.colors.textTertiary,
    marginLeft: 8,
  },
});
