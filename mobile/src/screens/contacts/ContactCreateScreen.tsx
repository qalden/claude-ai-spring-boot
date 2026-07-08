import React from 'react';
import { StyleSheet, View } from 'react-native';
import Toast from 'react-native-toast-message';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PersonForm } from '../../components/forms/PersonForm';
import { useCreatePerson } from '../../api/hooks/usePersons';
import { mapApiError } from '../../utils/errorMapper';
import type { PersonRequest } from '../../api/types';
import { theme } from '../../config/theme';

type ContactCreateScreenProps = NativeStackScreenProps<
  any,
  'ContactCreate'
>;

export function ContactCreateScreen({
  navigation,
}: ContactCreateScreenProps) {
  const mutation = useCreatePerson();

  const handleSubmit = async (data: PersonRequest) => {
    try {
      await mutation.mutateAsync(data);
      Toast.show({
        type: 'success',
        text1: 'Contact created',
        text2: `${data.firstName} ${data.lastName} has been added.`,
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

  return (
    <View style={styles.container}>
      <PersonForm
        onSubmit={handleSubmit}
        isLoading={mutation.isPending}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.surface,
  },
});
