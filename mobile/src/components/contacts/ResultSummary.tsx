import React from 'react';
import { StyleSheet, Text, View, ScrollView, FlatList } from 'react-native';
import { Button } from 'react-native-paper';
// @ts-ignore
import { Ionicons } from '@expo/vector-icons';
import type { PersonBatchResult } from '../../api/types';
import { theme } from '../../config/theme';

interface Props {
  result: PersonBatchResult;
  onBack: () => void;
  onImportMore: () => void;
}

export function ResultSummary({
  result,
  onBack,
  onImportMore,
}: Props) {
  const hasDuplicates = result.duplicates.length > 0;
  const hasInvalid = result.invalid.length > 0;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Ionicons
          name="checkmark-circle"
          size={64}
          color={theme.colors.success}
        />
        <Text style={styles.title}>Import Complete</Text>
      </View>

      <View style={styles.countGrid}>
        <View style={styles.countItem}>
          <Text style={styles.countNumber}>
            {result.imported.length}
          </Text>
          <Text style={styles.countLabel}>Imported</Text>
        </View>
        <View style={styles.countItem}>
          <Text
            style={[
              styles.countNumber,
              hasDuplicates && styles.warningNumber,
            ]}
          >
            {result.duplicates.length}
          </Text>
          <Text style={styles.countLabel}>Duplicates</Text>
        </View>
        <View style={styles.countItem}>
          <Text
            style={[
              styles.countNumber,
              hasInvalid && styles.errorNumber,
            ]}
          >
            {result.invalid.length}
          </Text>
          <Text style={styles.countLabel}>Invalid</Text>
        </View>
      </View>

      {hasDuplicates && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Skipped Duplicates</Text>
          <FlatList
            data={result.duplicates}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View style={styles.listItem}>
                <Ionicons
                  name="duplicate"
                  size={16}
                  color={theme.colors.warning}
                  style={styles.listIcon}
                />
                <Text style={styles.listText}>{item.email}</Text>
              </View>
            )}
            keyExtractor={(item) => `dup-${item.email}`}
          />
        </View>
      )}

      {hasInvalid && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Invalid Entries</Text>
          <FlatList
            data={result.invalid}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View style={styles.errorItem}>
                <Ionicons
                  name="close-circle"
                  size={16}
                  color={theme.colors.danger}
                  style={styles.listIcon}
                />
                <View style={styles.errorContent}>
                  <Text style={styles.errorTitle}>
                    Row {item.index + 1}
                  </Text>
                  {Object.entries(item.errors).map(([field, msg]) => (
                    <Text
                      key={field}
                      style={styles.errorDetail}
                    >
                      {field}: {msg}
                    </Text>
                  ))}
                </View>
              </View>
            )}
            keyExtractor={(item) => `inv-${item.index}-${Object.keys(item.errors).join(',')}`}
          />
        </View>
      )}

      <View style={styles.buttons}>
        <Button
          mode="outlined"
          onPress={onBack}
          style={styles.button}
        >
          Back to Contacts
        </Button>
        <Button
          mode="contained"
          onPress={onImportMore}
          style={styles.button}
        >
          Import More
        </Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.surface,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginTop: 12,
  },
  countGrid: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 24,
  },
  countItem: {
    flex: 1,
    backgroundColor: theme.colors.surfaceLight,
    borderRadius: 8,
    padding: 16,
    marginHorizontal: 6,
    alignItems: 'center',
  },
  countNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.colors.success,
  },
  warningNumber: {
    color: theme.colors.warning,
  },
  errorNumber: {
    color: theme.colors.danger,
  },
  countLabel: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 4,
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    marginBottom: 12,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray100,
  },
  listIcon: {
    marginRight: 10,
  },
  listText: {
    fontSize: 13,
    color: theme.colors.gray600,
    flex: 1,
  },
  errorItem: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 10,
    backgroundColor: theme.colors.dangerLight,
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.danger,
    marginBottom: 8,
    borderRadius: 4,
  },
  errorContent: {
    marginLeft: 8,
    flex: 1,
  },
  errorTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.danger,
  },
  errorDetail: {
    fontSize: 12,
    color: theme.colors.dangerDark,
    marginTop: 2,
  },
  buttons: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    gap: 12,
  },
  button: {
    marginBottom: 8,
  },
});
