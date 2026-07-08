import React, { useState, useEffect, useCallback } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
} from 'react-native';
import { Button } from 'react-native-paper';
import Toast from 'react-native-toast-message';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { readDeviceContacts } from '../../contacts-import/read';
import { mapContacts } from '../../contacts-import/map';
import { useBatchImportPersons } from '../../api/hooks/usePersons';
import { mapApiError } from '../../utils/errorMapper';
import { ContactChecklistRow } from '../../components/contacts/ContactChecklistRow';
import { ResultSummary } from '../../components/contacts/ResultSummary';
import { EmptyState } from '../../components/common/EmptyState';
import type {
  MappedContact,
  mapContacts as mapContactsType,
} from '../../contacts-import/map';
import type { PersonBatchResult } from '../../api/types';
import { theme } from '../../config/theme';

type ContactImportScreenProps = NativeStackScreenProps<
  any,
  'ContactImport'
>;

export function ContactImportScreen({
  navigation,
}: ContactImportScreenProps) {
  const [allContacts, setAllContacts] = useState<MappedContact[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PersonBatchResult | null>(null);

  const mutation = useBatchImportPersons();

  const loadContacts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const devices = await readDeviceContacts();
      const mapped = mapContacts(devices);
      setAllContacts(mapped);
      setSelectedIds(new Set());
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : 'Failed to read device contacts';
      setError(errorMsg);
      Toast.show({
        type: 'error',
        text1: 'Permission Denied',
        text2:
          'Please grant contacts permission in your device settings.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  const toggleSelection = useCallback((index: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  }, []);

  const handleSubmit = async () => {
    const selected = allContacts.filter((c) =>
      selectedIds.has(c.index)
    );

    if (selected.length === 0) {
      Toast.show({
        type: 'error',
        text1: 'No contacts selected',
        text2: 'Please select at least one contact to import.',
      });
      return;
    }

    try {
      const persons = selected.map((c) => ({
        firstName: c.mapped.firstName || '',
        lastName: c.mapped.lastName || '',
        email: c.mapped.email || '',
        phone: c.mapped.phone,
      }));

      const response = await mutation.mutateAsync({ persons });
      setResult(response);
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: 'Import Failed',
        text2: mapApiError(err),
      });
    }
  };

  const handleImportMore = () => {
    setResult(null);
    loadContacts();
  };

  const handleBack = () => {
    navigation.goBack();
  };

  // Show result summary
  if (result) {
    return (
      <ResultSummary
        result={result}
        onBack={handleBack}
        onImportMore={handleImportMore}
      />
    );
  }

  // Show loading spinner
  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Reading device contacts...</Text>
      </View>
    );
  }

  // Show error state
  if (error) {
    return (
      <EmptyState
        icon="alert-circle"
        title="Error"
        description={error}
        ctaLabel="Try Again"
        onCta={loadContacts}
      />
    );
  }

  // Show empty state
  if (allContacts.length === 0) {
    return (
      <EmptyState
        icon="contacts"
        title="No Contacts Found"
        description="Your device has no contacts to import."
        ctaLabel="Try Again"
        onCta={loadContacts}
      />
    );
  }

  const selectedCount = selectedIds.size;
  const isSubmitDisabled =
    selectedCount === 0 || mutation.isPending;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>
          {selectedCount} of {allContacts.length} selected
        </Text>
      </View>

      <FlatList
        data={allContacts}
        renderItem={({ item }) => (
          <ContactChecklistRow
            contact={item}
            selected={selectedIds.has(item.index)}
            onToggle={() => toggleSelection(item.index)}
          />
        )}
        keyExtractor={(item) => item.index.toString()}
        scrollEnabled
      />

      <View style={styles.footer}>
        <Button
          mode="outlined"
          onPress={handleBack}
          disabled={mutation.isPending}
          loading={mutation.isPending}
          style={styles.button}
        >
          Cancel
        </Button>
        <Button
          mode="contained"
          onPress={handleSubmit}
          disabled={isSubmitDisabled}
          loading={mutation.isPending}
          style={styles.button}
        >
          Import {selectedCount > 0 ? selectedCount : 0} Contact
          {selectedCount !== 1 ? 's' : ''}
        </Button>
      </View>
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
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: theme.colors.surfaceLight,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  button: {
    flex: 1,
  },
});
