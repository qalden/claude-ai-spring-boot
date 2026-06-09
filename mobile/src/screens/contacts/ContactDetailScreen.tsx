import React, { useMemo } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Button } from 'react-native-paper';
import Toast from 'react-native-toast-message';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { usePerson, useDeletePerson } from '../../api/hooks/usePersons';
import { useReminders } from '../../api/hooks/useReminders';
import { getAvatarColor, getInitials } from '../../utils/avatarColor';
import { mapApiError } from '../../utils/errorMapper';
import type { ReminderResponse } from '../../api/types';

type ContactDetailScreenProps = NativeStackScreenProps<
  any,
  'ContactDetail'
>;

export function ContactDetailScreen({
  route,
  navigation,
}: ContactDetailScreenProps) {
  const { id } = route.params as { id: number };

  const {
    data: person,
    isLoading: isPersonLoading,
    error: personError,
  } = usePerson(id);

  const { data: remindersData } = useReminders({
    personId: id,
  });

  const reminders = useMemo(
    () => remindersData?.pages.flatMap((p) => p.content) ?? [],
    [remindersData]
  );

  const pendingReminders = useMemo(
    () => reminders.filter((r) => r.status === 'PENDING'),
    [reminders]
  );

  const reminderCounts = useMemo(
    () => ({
      pending: reminders.filter((r) => r.status === 'PENDING').length,
      completed: reminders.filter((r) => r.status === 'COMPLETED').length,
      cancelled: reminders.filter((r) => r.status === 'CANCELLED').length,
    }),
    [reminders]
  );

  const deletePersonMutation = useDeletePerson();

  const handleDelete = () => {
    Alert.alert(
      'Delete Contact',
      'Are you sure you want to delete this contact? This cannot be undone.',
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
              await deletePersonMutation.mutateAsync(id);
              Toast.show({
                type: 'success',
                text1: 'Contact deleted',
              });
              navigation.goBack();
            } catch (error) {
              Toast.show({
                type: 'error',
                text1: 'Error',
                text2: mapApiError(error),
              });
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  if (isPersonLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  if (!person || personError) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Contact not found</Text>
      </View>
    );
  }

  const avatarBgColor = getAvatarColor(`${person.firstName} ${person.lastName}`);
  const initials = getInitials(person.firstName, person.lastName);

  return (
    <ScrollView style={styles.container}>
      {/* Contact Card */}
      <View style={styles.contactCard}>
        <View style={[styles.largeAvatar, { backgroundColor: avatarBgColor }]}>
          <Text style={styles.largeInitials}>{initials}</Text>
        </View>
        <Text style={styles.fullName}>
          {person.firstName} {person.lastName}
        </Text>
        <Text style={styles.email}>{person.email}</Text>
        {person.phone && <Text style={styles.phone}>{person.phone}</Text>}
      </View>

      {/* Reminders Summary */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Reminders</Text>
        <View style={styles.reminderCounts}>
          <View style={styles.countCard}>
            <Text style={styles.countValue}>{reminderCounts.pending}</Text>
            <Text style={styles.countLabel}>Pending</Text>
          </View>
          <View style={styles.countCard}>
            <Text style={[styles.countValue, { color: '#22C55E' }]}>
              {reminderCounts.completed}
            </Text>
            <Text style={styles.countLabel}>Completed</Text>
          </View>
          <View style={styles.countCard}>
            <Text style={[styles.countValue, { color: '#6B7280' }]}>
              {reminderCounts.cancelled}
            </Text>
            <Text style={styles.countLabel}>Cancelled</Text>
          </View>
        </View>

        {pendingReminders.length > 0 && (
          <View style={styles.pendingRemindersContainer}>
            <Text style={styles.pendingTitle}>Pending Reminders</Text>
            {pendingReminders.map((reminder) => (
              <ReminderRow
                key={reminder.id}
                reminder={reminder}
                onPress={() =>
                  navigation.navigate('ReminderDetail', { id: reminder.id })
                }
              />
            ))}
          </View>
        )}
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <Button
          mode="contained"
          onPress={() =>
            navigation.navigate('ContactEdit', { id: person.id })
          }
          style={styles.actionButton}
        >
          Edit Contact
        </Button>
        <Button
          mode="outlined"
          onPress={handleDelete}
          textColor="#EF4444"
          style={styles.actionButton}
        >
          Delete Contact
        </Button>
      </View>
    </ScrollView>
  );
}

interface ReminderRowProps {
  reminder: ReminderResponse;
  onPress: () => void;
}

function ReminderRow({ reminder, onPress }: ReminderRowProps) {
  return (
    <TouchableOpacity
      style={styles.reminderRow}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.reminderContent}>
        <Text style={styles.reminderTitle}>{reminder.title}</Text>
        {reminder.description && (
          <Text style={styles.reminderDescription}>
            {reminder.description}
          </Text>
        )}
        <Text style={styles.reminderTime}>
          {new Date(reminder.remindAt).toLocaleString()}
        </Text>
      </View>
      <View style={styles.reminderChip}>
        <Text style={styles.reminderChipText}>{reminder.priority}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contactCard: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#F9FAFB',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  largeAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  largeInitials: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 28,
  },
  fullName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  phone: {
    fontSize: 14,
    color: '#6B7280',
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  reminderCounts: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 8,
  },
  countCard: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  countValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#3B82F6',
    marginBottom: 4,
  },
  countLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  pendingRemindersContainer: {
    marginTop: 8,
  },
  pendingTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  reminderRow: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    marginBottom: 8,
    alignItems: 'center',
  },
  reminderContent: {
    flex: 1,
  },
  reminderTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  reminderDescription: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 2,
  },
  reminderTime: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  reminderChip: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginLeft: 8,
  },
  reminderChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  actions: {
    padding: 16,
    gap: 8,
  },
  actionButton: {
    marginVertical: 4,
  },
  errorText: {
    fontSize: 16,
    color: '#EF4444',
  },
});
