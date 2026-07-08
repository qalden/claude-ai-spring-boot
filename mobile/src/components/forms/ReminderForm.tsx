import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  KeyboardAvoidingView,
  Platform,
  Text,
  TouchableOpacity,
} from 'react-native';
import { TextInput, Button } from 'react-native-paper';
import { useDebouncedCallback } from 'use-debounce';
import {
  useForm,
  Controller,
  FieldValues,
  SubmitHandler,
} from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { theme } from '../../config/theme';
import type {
  ReminderCreateRequest,
  ReminderUpdateRequest,
  ReminderPriority,
} from '../../api/types';
import {
  useCreateReminder,
  useUpdateReminder,
  useReminder,
} from '../../api/hooks/useReminders';
import { usePersons } from '../../api/hooks/usePersons';

const reminderSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(255, 'Title must be 255 characters or less'),
  description: z
    .string()
    .max(500, 'Description must be 500 characters or less')
    .optional(),
  remindAt: z
    .string()
    .min(1, 'Reminder date and time is required')
    .refine(
      (val) => new Date(val) > new Date(),
      'Reminder must be in the future'
    ),
  priority: z
    .enum(['LOW', 'MEDIUM', 'HIGH'])
    .optional()
    .transform((val) => val || 'MEDIUM'),
  personId: z
    .number()
    .int('Person must be selected')
    .positive('Person must be selected'),
});

type ReminderFormData = {
  title: string;
  description?: string;
  remindAt: string;
  priority?: ReminderPriority;
  personId: number;
};

interface ReminderFormProps {
  mode: 'create' | 'edit';
  reminderId?: number;
  prefilledPersonId?: number;
  onSuccess: () => void;
}

export function ReminderForm({
  mode,
  reminderId,
  prefilledPersonId,
  onSuccess,
}: ReminderFormProps) {
  const [contactSearchQuery, setContactSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');

  // Handle debounced search
  const handleSearchChange = useDebouncedCallback((query: string) => {
    setDebouncedSearchQuery(query);
  }, 300);

  const { data: personsData, isLoading: personsLoading } = usePersons(
    debouncedSearchQuery || undefined
  );

  const { data: reminderData } = useReminder(reminderId || 0);
  const createReminder = useCreateReminder();
  const updateReminder = useUpdateReminder(reminderId || 0);

  const isLoading =
    createReminder.isPending ||
    updateReminder.isPending ||
    personsLoading ||
    (mode === 'edit' && !reminderData);

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<ReminderFormData>({
    resolver: zodResolver(reminderSchema),
    mode: 'onBlur',
    defaultValues:
      mode === 'edit' && reminderData
        ? {
            title: reminderData.title,
            description: reminderData.description,
            remindAt: reminderData.remindAt,
            priority: reminderData.priority,
            personId: reminderData.person.id,
          }
        : {
            title: '',
            description: '',
            remindAt: '',
            priority: 'MEDIUM' as ReminderPriority,
            personId: prefilledPersonId || 0,
          },
  });

  const onSubmitHandler: SubmitHandler<ReminderFormData> = async (data) => {
    try {
      if (mode === 'create') {
        const createData: ReminderCreateRequest = {
          title: data.title,
          ...(data.description && data.description.trim() && {
            description: data.description,
          }),
          remindAt: data.remindAt,
          priority: data.priority || 'MEDIUM',
          personId: data.personId,
        };
        await createReminder.mutateAsync(createData);
      } else {
        const updateData: ReminderUpdateRequest = {
          title: data.title,
          ...(data.description && data.description.trim() && {
            description: data.description,
          }),
          remindAt: data.remindAt,
          priority: data.priority || 'MEDIUM',
        };
        await updateReminder.mutateAsync(updateData);
      }
      onSuccess();
    } catch (error) {
      console.error('Error submitting reminder:', error);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <Controller
          control={control}
          name="title"
          render={({ field: { onChange, onBlur, value } }) => (
            <View style={styles.inputContainer}>
              <TextInput
                label="Title *"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                editable={!isLoading}
                mode="outlined"
                style={styles.input}
                outlineColor={theme.colors.accentNeutral}
                activeOutlineColor={theme.colors.primary}
              />
              {errors.title && (
                <Text style={styles.errorText}>{errors.title.message}</Text>
              )}
            </View>
          )}
        />

        <Controller
          control={control}
          name="description"
          render={({ field: { onChange, onBlur, value } }) => (
            <View style={styles.inputContainer}>
              <TextInput
                label="Description"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                editable={!isLoading}
                mode="outlined"
                multiline
                numberOfLines={4}
                style={styles.input}
                outlineColor={theme.colors.accentNeutral}
                activeOutlineColor={theme.colors.primary}
              />
              {errors.description && (
                <Text style={styles.errorText}>
                  {errors.description.message}
                </Text>
              )}
            </View>
          )}
        />

        <Controller
          control={control}
          name="remindAt"
          render={({ field: { onChange, onBlur, value } }) => (
            <View style={styles.inputContainer}>
              <TextInput
                label="Remind At (ISO 8601) *"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                editable={!isLoading}
                mode="outlined"
                placeholder="2024-12-31T23:59:00"
                style={styles.input}
                outlineColor={theme.colors.accentNeutral}
                activeOutlineColor={theme.colors.primary}
              />
              {errors.remindAt && (
                <Text style={styles.errorText}>{errors.remindAt.message}</Text>
              )}
            </View>
          )}
        />

        <Controller
          control={control}
          name="priority"
          render={({ field: { onChange, onBlur, value } }) => (
            <View style={styles.inputContainer}>
              <TextInput
                label="Priority (LOW/MEDIUM/HIGH)"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                editable={!isLoading}
                mode="outlined"
                style={styles.input}
                outlineColor={theme.colors.accentNeutral}
                activeOutlineColor={theme.colors.primary}
              />
              {errors.priority && (
                <Text style={styles.errorText}>{errors.priority.message}</Text>
              )}
            </View>
          )}
        />

        <View style={styles.inputContainer}>
          <Text style={styles.sectionTitle}>Select Person *</Text>
          <TextInput
            placeholder="Search contacts..."
            value={contactSearchQuery}
            onChangeText={(text) => {
              setContactSearchQuery(text);
              handleSearchChange(text);
            }}
            editable={!isLoading}
            mode="outlined"
            style={styles.input}
            outlineColor={theme.colors.accentNeutral}
            activeOutlineColor={theme.colors.primary}
          />
        </View>

        <Controller
          control={control}
          name="personId"
          render={({ field: { onChange, value } }) => (
            <View style={styles.inputContainer}>
              {personsData?.pages && personsData.pages.length > 0 ? (
                <View style={styles.personList}>
                  {personsData.pages[0].content.map((person) => (
                    <TouchableOpacity
                      key={person.id}
                      style={[
                        styles.personOption,
                        value === person.id && styles.personOptionSelected,
                      ]}
                      onPress={() => onChange(person.id)}
                    >
                      <Text style={styles.personName}>
                        {person.firstName} {person.lastName}
                      </Text>
                      <Text style={styles.personEmail}>{person.email}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              ) : (
                <Text style={styles.emptyText}>No contacts found</Text>
              )}
              {errors.personId && (
                <Text style={styles.errorText}>{errors.personId.message}</Text>
              )}
            </View>
          )}
        />

        <Button
          mode="contained"
          onPress={handleSubmit(onSubmitHandler)}
          loading={isLoading}
          disabled={!isValid || isLoading}
          style={styles.submitButton}
        >
          {mode === 'create' ? 'Create Reminder' : 'Update Reminder'}
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: theme.colors.textPrimary,
  },
  inputContainer: {
    marginBottom: 12,
  },
  input: {
    marginVertical: 4,
  },
  errorText: {
    fontSize: 12,
    color: theme.colors.danger,
    marginTop: 4,
  },
  submitButton: {
    marginTop: 24,
    marginBottom: 32,
    paddingVertical: 8,
  },
  personList: {
    borderWidth: 1,
    borderColor: theme.colors.neutral,
    borderRadius: 8,
    marginVertical: 8,
  },
  personOption: {
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  personOptionSelected: {
    backgroundColor: theme.colors.primarySoft,
  },
  personName: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.textPrimary,
    marginBottom: 4,
  },
  personEmail: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  emptyText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginVertical: 16,
    textAlign: 'center',
  },
});
