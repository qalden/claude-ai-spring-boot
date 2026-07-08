import React from 'react';
import { StyleSheet, View, ActivityIndicator } from 'react-native';
import Toast from 'react-native-toast-message';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PersonForm } from '../../components/forms/PersonForm';
import { usePerson, useUpdatePerson } from '../../api/hooks/usePersons';
import { mapApiError } from '../../utils/errorMapper';
import type { PersonRequest } from '../../api/types';
import { theme } from '../../config/theme';

type ContactEditScreenProps = NativeStackScreenProps<any, 'ContactEdit'>;

export function ContactEditScreen({
  route,
  navigation,
}: ContactEditScreenProps) {
  const { id } = route.params as { id: number };

  const { data: person, isLoading: isPersonLoading } = usePerson(id);
  const updateMutation = useUpdatePerson(id);

  const handleSubmit = async (data: PersonRequest) => {
    try {
      await updateMutation.mutateAsync(data);
      Toast.show({
        type: 'success',
        text1: 'Contact updated',
        text2: `${data.firstName} ${data.lastName} has been updated.`,
      });
      navigation.goBack();
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: mapApiError(error),
      });
    }
  };

  if (isPersonLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {person && (
        <PersonForm
          initialValues={person}
          onSubmit={handleSubmit}
          isLoading={updateMutation.isPending}
        />
      )}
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
});
