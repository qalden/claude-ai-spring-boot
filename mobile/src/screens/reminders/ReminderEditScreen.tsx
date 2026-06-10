import React from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ReminderForm } from '../../components/forms/ReminderForm';

type ReminderEditScreenProps = NativeStackScreenProps<any, 'ReminderEdit'>;

export function ReminderEditScreen({
  navigation,
  route,
}: ReminderEditScreenProps) {
  const { id } = route.params as { id: number };

  return (
    <ReminderForm
      mode="edit"
      reminderId={id}
      onSuccess={() => navigation.goBack()}
    />
  );
}
