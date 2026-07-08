import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
// @ts-ignore
import { Ionicons } from '@expo/vector-icons';
import { Button } from 'react-native-paper';
import { theme } from '../../config/theme';

interface Props {
  icon: string;
  title: string;
  description: string;
  ctaLabel?: string;
  onCta?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  ctaLabel,
  onCta,
}: Props) {
  return (
    <View style={styles.container}>
      <Ionicons name={icon} size={48} color={theme.colors.textTertiary} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      {ctaLabel && onCta && (
        <Button mode="contained" onPress={onCta} style={styles.button}>
          {ctaLabel}
        </Button>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: { fontSize: 18, fontWeight: '600', marginTop: 12 },
  description: { fontSize: 14, color: theme.colors.textSecondary, textAlign: 'center', marginTop: 4 },
  button: { marginTop: 16 },
});
