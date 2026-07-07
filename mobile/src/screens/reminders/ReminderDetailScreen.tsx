import React, {
  useMemo,
  useLayoutEffect,
  useCallback,
  useState,
} from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  FlatList,
} from 'react-native';
import { Button } from 'react-native-paper';
import Toast from 'react-native-toast-message';
import { useQueryClient } from '@tanstack/react-query';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  useReminder,
  useUpdateReminder,
  useSnoozeReminder,
  useDeleteReminder,
} from '../../api/hooks/useReminders';
import { getAvatarColor, getInitials } from '../../utils/avatarColor';
import {
  formatRemindAt,
  isOverdue,
  toUTC,
} from '../../utils/datetime';
import { mapApiError } from '../../utils/errorMapper';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { theme } from '../../config/theme';
import type { ReminderStatus } from '../../api/types';

type ReminderDetailScreenProps = NativeStackScreenProps<
  any,
  'ReminderDetail'
>;

const SNOOZE_PRESETS = [
  { label: '15 minutes', minutes: 15 },
  { label: '30 minutes', minutes: 30 },
  { label: '1 hour', minutes: 60 },
  {
    label: 'Tomorrow 9:00 AM',
    custom: true,
    getTime: () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(9, 0, 0, 0);
      return toUTC(tomorrow.toISOString());
    },
  },
];

export function ReminderDetailScreen({
  route,
  navigation,
}: ReminderDetailScreenProps) {
  const { id } = route.params as { id: number };
  const [snoozeModalVisible, setSnoozeModalVisible] = useState(false);

  const { data: reminder, isLoading, error } = useReminder(id);
  const updateReminderMutation = useUpdateReminder(id);
  const snoozeReminderMutation = useSnoozeReminder(id);
  const deleteReminderMutation = useDeleteReminder();
  const queryClient = useQueryClient();

  const overdue = useMemo(
    () => (reminder ? isOverdue(reminder.remindAt, reminder.status) : false),
    [reminder]
  );

  const handleUpdateStatus = useCallback(
    async (newStatus: ReminderStatus) => {
      if (!reminder) return;
      try {
        await updateReminderMutation.mutateAsync({
          title: reminder.title,
          description: reminder.description,
          remindAt: reminder.remindAt,
          priority: reminder.priority,
          status: newStatus,
        });
        Toast.show({
          type: 'success',
          text1: `Reminder ${newStatus.toLowerCase()}`,
        });
      } catch (err) {
        Toast.show({
          type: 'error',
          text1: mapApiError(err),
        });
      }
    },
    [reminder, updateReminderMutation]
  );

  const handleSnooze = useCallback(
    async (snoozedUntilIso: string) => {
      try {
        await snoozeReminderMutation.mutateAsync({
          snoozedUntil: snoozedUntilIso,
        });
        Toast.show({
          type: 'success',
          text1: 'Reminder snoozed',
        });
        setSnoozeModalVisible(false);
      } catch (err) {
        Toast.show({
          type: 'error',
          text1: mapApiError(err),
        });
      }
    },
    [snoozeReminderMutation]
  );

  const handleDelete = () => {
    Alert.alert(
      'Delete Reminder',
      'Delete this reminder permanently?',
      [
        {
          text: 'Cancel',
          onPress: () => {},
          style: 'cancel',
        },
        {
          text: 'Delete',
          onPress: async () => {
            try {
              await deleteReminderMutation.mutateAsync(id);
              Toast.show({
                type: 'success',
                text1: 'Reminder deleted',
              });
              navigation.goBack();
            } catch (err) {
              Toast.show({
                type: 'error',
                text1: mapApiError(err),
              });
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  const handleReopen = () => {
    Alert.alert(
      'Reopen Reminder',
      'Reopen this reminder?',
      [
        {
          text: 'Cancel',
          onPress: () => {},
          style: 'cancel',
        },
        {
          text: 'OK',
          onPress: () => handleUpdateStatus('PENDING'),
          style: 'default',
        },
      ]
    );
  };

  const handleCancel = () => {
    Alert.alert(
      'Cancel Reminder',
      'Cancel this reminder?',
      [
        {
          text: 'Cancel',
          onPress: () => {},
          style: 'cancel',
        },
        {
          text: 'OK',
          onPress: () => handleUpdateStatus('CANCELLED'),
          style: 'destructive',
        },
      ]
    );
  };

  // Set header right buttons
  useLayoutEffect(() => {
    if (reminder) {
      navigation.setOptions({
        headerRight: () => (
          <View style={{ flexDirection: 'row', marginRight: 8 }}>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('ReminderEdit', { id: reminder.id })
              }
              style={{ marginRight: 16 }}
            >
              <Text style={{ color: theme.colors.primary, fontSize: 14, fontWeight: '600' }}>
                Edit
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleDelete}>
              <Text style={{ color: theme.colors.danger, fontSize: 14, fontWeight: '600' }}>
                Delete
              </Text>
            </TouchableOpacity>
          </View>
        ),
      });
    }
  }, [navigation, reminder?.id]);

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (!reminder || error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Reminder not found</Text>
      </View>
    );
  }

  const avatarBgColor = getAvatarColor(
    `${reminder.person.firstName} ${reminder.person.lastName}`
  );
  const initials = getInitials(
    reminder.person.firstName,
    reminder.person.lastName
  );

  return (
    <>
      <ScrollView style={styles.container}>
        {/* Overdue Banner */}
        {overdue && (
          <View style={styles.overdueBanner}>
            <Text style={styles.overdueBannerText}>
              This reminder is OVERDUE
            </Text>
          </View>
        )}

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{reminder.title}</Text>
          {reminder.description && (
            <Text style={styles.description}>{reminder.description}</Text>
          )}
        </View>

        {/* Status & Priority */}
        <View style={styles.badgesRow}>
          <StatusBadge status={reminder.status} />
          <PriorityBadge priority={reminder.priority} />
        </View>

        {/* Reminder Time */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Remind at</Text>
          <Text style={styles.sectionValue}>
            {formatRemindAt(reminder.remindAt)}
          </Text>
        </View>

        {/* Snoozed Until */}
        {reminder.snoozedUntil && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Snoozed until</Text>
            <Text style={styles.sectionValue}>
              {new Date(reminder.snoozedUntil).toLocaleString()}
            </Text>
          </View>
        )}

        {/* Contact */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact</Text>
          <TouchableOpacity
            style={styles.contactRow}
            onPress={() =>
              navigation.navigate('ContactDetail', {
                id: reminder.person.id,
              })
            }
            activeOpacity={0.7}
          >
            <View
              style={[styles.largeAvatar, { backgroundColor: avatarBgColor }]}
            >
              <Text style={styles.largeInitials}>{initials}</Text>
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactName}>
                {reminder.person.firstName} {reminder.person.lastName}
              </Text>
              <Text style={styles.contactEmail}>{reminder.person.email}</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsSection}>
          {reminder.status === 'PENDING' && (
            <>
              <Button
                mode="contained"
                onPress={() => handleUpdateStatus('COMPLETED')}
                loading={updateReminderMutation.isPending}
                disabled={updateReminderMutation.isPending}
                style={styles.actionButton}
                buttonColor={theme.colors.success}
                labelStyle={{ fontSize: 14, fontWeight: '600' }}
              >
                Mark Complete
              </Button>
              <Button
                mode="contained"
                onPress={() => setSnoozeModalVisible(true)}
                loading={snoozeReminderMutation.isPending}
                disabled={snoozeReminderMutation.isPending}
                style={styles.actionButton}
                buttonColor={theme.colors.info}
                labelStyle={{ fontSize: 14, fontWeight: '600' }}
              >
                Snooze
              </Button>
              <Button
                mode="outlined"
                onPress={handleCancel}
                disabled={updateReminderMutation.isPending}
                style={styles.actionButton}
                labelStyle={{ fontSize: 14, fontWeight: '600', color: theme.colors.danger }}
              >
                Cancel
              </Button>
            </>
          )}
          {reminder.status === 'COMPLETED' && (
            <Button
              mode="contained"
              onPress={handleReopen}
              disabled={updateReminderMutation.isPending}
              style={styles.actionButton}
              buttonColor={theme.colors.info}
              labelStyle={{ fontSize: 14, fontWeight: '600' }}
            >
              Reopen
            </Button>
          )}
        </View>
      </ScrollView>

      {/* Snooze Modal */}
      <Modal
        visible={snoozeModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setSnoozeModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Snooze Reminder</Text>
              <TouchableOpacity
                onPress={() => setSnoozeModalVisible(false)}
                style={styles.modalCloseButton}
              >
                <Text style={styles.modalCloseText}>Close</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={SNOOZE_PRESETS}
              keyExtractor={(item) => item.label}
              renderItem={({ item }) => (
                <Pressable
                  style={styles.snoozeOption}
                  onPress={() => {
                    const snoozedUntil = item.custom
                      ? (item.getTime as () => string)()
                      : new Date(
                          Date.now() + item.minutes! * 60 * 1000
                        ).toISOString();
                    handleSnooze(snoozedUntil);
                  }}
                >
                  <Text style={styles.snoozeOptionText}>{item.label}</Text>
                </Pressable>
              )}
              scrollEnabled={false}
            />
          </View>
        </View>
      </Modal>
    </>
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
  overdueBanner: {
    backgroundColor: theme.colors.dangerLight,
    padding: 12,
    margin: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.danger,
  },
  overdueBannerText: {
    color: theme.colors.danger,
    fontWeight: '600',
    fontSize: 14,
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  badgesRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  section: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    marginBottom: 12,
  },
  sectionLabel: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  sectionValue: {
    fontSize: 15,
    color: theme.colors.textPrimary,
    fontWeight: '500',
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  largeAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  largeInitials: {
    color: theme.colors.surface,
    fontWeight: '700',
    fontSize: 20,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    marginBottom: 2,
  },
  contactEmail: {
    fontSize: 13,
    color: theme.colors.textSecondary,
  },
  actionsSection: {
    padding: 16,
    gap: 12,
  },
  actionButton: {
    marginVertical: 6,
  },
  errorText: {
    fontSize: 16,
    color: theme.colors.danger,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 32,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.textPrimary,
  },
  modalCloseButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  modalCloseText: {
    color: theme.colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  snoozeOption: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  snoozeOptionText: {
    fontSize: 16,
    color: theme.colors.textPrimary,
    fontWeight: '500',
  },
});
