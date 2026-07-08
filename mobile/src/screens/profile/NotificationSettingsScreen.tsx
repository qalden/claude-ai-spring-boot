import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Button, Snackbar, SegmentedButtons } from 'react-native-paper';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useNotificationPrefs, useUpdateNotificationPrefs } from '../../api/hooks/useNotificationPrefs';
import type { NotificationPreference } from '../../api/types';
import { theme } from '../../config/theme';

type NotificationSettingsScreenProps = NativeStackScreenProps<
  any,
  'NotificationSettings'
>;

const AVAILABLE_SOUNDS = ['default', 'chime', 'alarm'];

const DEFAULT_PREFS: NotificationPreference = {
  defaultSound: 'default',
  soundLow: 'default',
  soundMedium: 'chime',
  soundHigh: 'alarm',
};

export function NotificationSettingsScreen({
  navigation,
}: NotificationSettingsScreenProps) {
  const { data: prefs, isLoading } = useNotificationPrefs();
  const updateMutation = useUpdateNotificationPrefs();

  const [preferences, setPreferences] = useState<NotificationPreference>(DEFAULT_PREFS);

  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarError, setSnackbarError] = useState(false);

  useEffect(() => {
    if (prefs) {
      setPreferences(prev => ({ ...DEFAULT_PREFS, ...prefs }));
    }
  }, [prefs]);

  const handleSave = async () => {
    try {
      await updateMutation.mutateAsync(preferences);
      setSnackbarMessage('Preferences saved successfully');
      setSnackbarError(false);
      setSnackbarVisible(true);
    } catch (err) {
      setSnackbarMessage('Failed to save preferences');
      setSnackbarError(true);
      setSnackbarVisible(true);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Default Sound</Text>
          <SegmentedButtons
            value={preferences.defaultSound}
            onValueChange={(value: string) =>
              setPreferences({ ...preferences, defaultSound: value })
            }
            buttons={AVAILABLE_SOUNDS.map((sound) => ({
              value: sound,
              label: sound,
            }))}
            style={styles.segmented}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Low Priority Sound</Text>
          <SegmentedButtons
            value={preferences.soundLow}
            onValueChange={(value: string) =>
              setPreferences({ ...preferences, soundLow: value })
            }
            buttons={AVAILABLE_SOUNDS.map((sound) => ({
              value: sound,
              label: sound,
            }))}
            style={styles.segmented}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Medium Priority Sound</Text>
          <SegmentedButtons
            value={preferences.soundMedium}
            onValueChange={(value: string) =>
              setPreferences({ ...preferences, soundMedium: value })
            }
            buttons={AVAILABLE_SOUNDS.map((sound) => ({
              value: sound,
              label: sound,
            }))}
            style={styles.segmented}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>High Priority Sound</Text>
          <SegmentedButtons
            value={preferences.soundHigh}
            onValueChange={(value: string) =>
              setPreferences({ ...preferences, soundHigh: value })
            }
            buttons={AVAILABLE_SOUNDS.map((sound) => ({
              value: sound,
              label: sound,
            }))}
            style={styles.segmented}
          />
        </View>

        <Button
          mode="contained"
          onPress={handleSave}
          loading={updateMutation.isPending}
          disabled={updateMutation.isPending}
          style={styles.saveButton}
        >
          Save Preferences
        </Button>
      </ScrollView>

      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
        style={snackbarError ? styles.snackbarError : styles.snackbar}
      >
        {snackbarMessage}
      </Snackbar>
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
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 32,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  segmented: {
    marginBottom: 8,
  },
  saveButton: {
    marginTop: 8,
  },
  snackbar: {
    backgroundColor: theme.colors.success,
  },
  snackbarError: {
    backgroundColor: theme.colors.danger,
  },
});
