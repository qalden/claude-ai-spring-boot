import React from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ReminderForm } from '../../components/forms/ReminderForm';

type ReminderCreateScreenProps = NativeStackScreenProps<
  any,
  'ReminderCreate'
>;

export function ReminderCreateScreen({
  navigation,
  route,
}: ReminderCreateScreenProps) {
  const prefilledPersonId = (
    route.params as { personId?: number } | undefined
  )?.personId;

  return (
    <ReminderForm
      mode="create"
      prefilledPersonId={prefilledPersonId}
      onSuccess={() => navigation.goBack()}
    />
  );
}
