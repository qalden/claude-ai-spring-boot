import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  TextInput,
  Modal,
  Clipboard,
} from 'react-native';
import { Button, Snackbar } from 'react-native-paper';
import { Swipeable } from 'react-native-gesture-handler';
// @ts-ignore
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useApiKeys, useCreateApiKey, useRevokeApiKey } from '../../api/hooks/useApiKeys';
import { formatRelative } from '../../utils/datetime';
import type { ApiKeyResponse } from '../../api/types';
import { theme } from '../../config/theme';

type ApiKeysScreenProps = NativeStackScreenProps<any, 'ApiKeys'>;

export function ApiKeysScreen({}: ApiKeysScreenProps) {
  const { data: apiKeys = [], isLoading, refetch } = useApiKeys();
  const createMutation = useCreateApiKey();
  const revokeMutation = useRevokeApiKey();

  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [plainTextVisible, setPlainTextVisible] = useState(false);
  const [label, setLabel] = useState('');
  const [plaintextKey, setPlaintextKey] = useState('');
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  const swipeableRefs = useRef<{ [key: number]: Swipeable | null }>({});

  useEffect(() => {
    return () => {
      swipeableRefs.current = {};
    };
  }, []);

  const handleCreateKey = async () => {
    if (!label.trim()) {
      Alert.alert('Error', 'Please enter a label for the API key');
      return;
    }

    try {
      const result = await createMutation.mutateAsync({ label });
      setPlaintextKey(result.plaintext);
      setPlainTextVisible(true);
      setLabel('');
      setCreateModalVisible(false);
    } catch (err) {
      Alert.alert('Error', 'Failed to create API key');
    }
  };

  const handleRevokeKey = (keyId: number) => {
    Alert.alert(
      'Revoke Key?',
      'This action cannot be undone. The API key will stop working immediately.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Revoke',
          onPress: async () => {
            try {
              await revokeMutation.mutateAsync(keyId);
              setSnackbarMessage('Key revoked');
              setSnackbarVisible(true);
              refetch();
            } catch (err) {
              Alert.alert('Error', 'Failed to revoke API key');
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  const handleCopyKey = async () => {
    try {
      await Clipboard.setString(plaintextKey);
      setSnackbarMessage('Key copied to clipboard');
      setSnackbarVisible(true);
    } catch (error) {
      setSnackbarMessage('Failed to copy key');
      setSnackbarVisible(true);
    }
  };

  const renderRightActions = (itemId: number, isRevoked: boolean) => {
    if (isRevoked) {
      return () => null;
    }

    return () => (
      <TouchableOpacity
        style={styles.deleteAction}
        onPress={() => {
          swipeableRefs.current[itemId]?.close();
          handleRevokeKey(itemId);
        }}
      >
        <Ionicons name="trash" size={24} color={theme.colors.surface} />
      </TouchableOpacity>
    );
  };

  const renderKeyItem = ({ item }: { item: ApiKeyResponse }) => {
    const isRevoked = !!item.revokedAt;

    const keyContent = (
      <View style={styles.keyRow}>
        <View style={styles.keyInfo}>
          <Text style={styles.keyLabel}>{item.label}</Text>
          <Text style={styles.keyId}>ID: {item.keyId.slice(0, 8)}...</Text>
          <Text style={styles.keyDate}>
            {formatRelative(item.createdAt)}
          </Text>
        </View>
        <View style={styles.keyRight}>
          <View
            style={[
              styles.statusBadge,
              isRevoked
                ? styles.statusRevoked
                : styles.statusActive,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                isRevoked
                  ? styles.statusTextRevoked
                  : styles.statusTextActive,
              ]}
            >
              {isRevoked ? 'Revoked' : 'Active'}
            </Text>
          </View>
        </View>
      </View>
    );

    if (isRevoked) {
      return keyContent;
    }

    return (
      <Swipeable
        ref={(ref) => {
          if (ref) {
            swipeableRefs.current[item.id] = ref;
          }
        }}
        renderRightActions={renderRightActions(item.id, isRevoked)}
        overshootRight={false}
        friction={2}
      >
        {keyContent}
      </Swipeable>
    );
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
      <FlatList
        data={apiKeys}
        renderItem={renderKeyItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="key" size={48} color={theme.colors.neutral} />
            <Text style={styles.emptyTitle}>No API Keys</Text>
            <Text style={styles.emptyDesc}>
              Create your first API key to get started
            </Text>
          </View>
        }
      />

      <Button
        mode="contained"
        icon="plus"
        onPress={() => setCreateModalVisible(true)}
        style={styles.fab}
      >
        Create New Key
      </Button>

      <Modal
        visible={createModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setCreateModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Create New API Key</Text>

            <Text style={styles.label}>Label</Text>
            <TextInput
              style={styles.input}
              placeholder="E.g., Mobile App, Backend Service"
              placeholderTextColor={theme.colors.textTertiary}
              value={label}
              onChangeText={setLabel}
              maxLength={100}
            />
            <Text style={styles.charCount}>
              {label.length}/100
            </Text>

            <View style={styles.modalActions}>
              <Button
                mode="outlined"
                onPress={() => setCreateModalVisible(false)}
                style={styles.cancelButton}
              >
                Cancel
              </Button>
              <Button
                mode="contained"
                onPress={handleCreateKey}
                loading={createMutation.isPending}
                disabled={createMutation.isPending}
                style={styles.createButton}
              >
                Create
              </Button>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={plainTextVisible}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setPlainTextVisible(false);
          setPlaintextKey('');
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>API Key Created</Text>

            <View style={styles.warningBox}>
              <Ionicons
                name="warning"
                size={20}
                color={theme.colors.warning}
                style={styles.warningIcon}
              />
              <Text style={styles.warningText}>
                This key is shown only once. Copy and store it securely.
              </Text>
            </View>

            <Text style={styles.keyDisplayLabel}>Your API Key:</Text>
            <View style={styles.keyDisplayBox}>
              <Text style={styles.keyDisplayText} selectable>
                {plaintextKey}
              </Text>
            </View>

            <View style={styles.plainTextActions}>
              <Button
                mode="contained"
                icon="content-copy"
                onPress={handleCopyKey}
                style={styles.copyButton}
              >
                Copy
              </Button>
              <Button
                mode="outlined"
                onPress={() => {
                  setPlainTextVisible(false);
                  setPlaintextKey('');
                }}
                style={styles.doneButton}
              >
                Done
              </Button>
            </View>
          </View>
        </View>
      </Modal>

      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={2000}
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
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 80,
  },
  keyRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginBottom: 12,
    backgroundColor: theme.colors.surfaceLight,
    borderRadius: 8,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  keyInfo: {
    flex: 1,
  },
  keyLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    marginBottom: 4,
  },
  keyId: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    marginBottom: 2,
  },
  keyDate: {
    fontSize: 12,
    color: theme.colors.textTertiary,
  },
  keyRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusActive: {
    backgroundColor: theme.colors.successLight,
  },
  statusRevoked: {
    backgroundColor: theme.colors.dangerLight,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statusTextActive: {
    color: theme.colors.successDark,
  },
  statusTextRevoked: {
    color: theme.colors.danger,
  },
  deleteAction: {
    backgroundColor: theme.colors.danger,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    borderRadius: 8,
    marginBottom: 12,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    marginTop: 12,
  },
  emptyDesc: {
    fontSize: 14,
    color: theme.colors.textTertiary,
    marginTop: 4,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    right: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 32,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: theme.colors.textPrimary,
    marginBottom: 4,
  },
  charCount: {
    fontSize: 12,
    color: theme.colors.textTertiary,
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  cancelButton: {
    flex: 1,
  },
  createButton: {
    flex: 1,
  },
  warningBox: {
    flexDirection: 'row',
    backgroundColor: theme.colors.warningLight,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.warning,
    padding: 12,
    borderRadius: 6,
    marginVertical: 16,
    alignItems: 'center',
  },
  warningIcon: {
    marginRight: 12,
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    color: theme.colors.warningDark,
    fontWeight: '500',
  },
  keyDisplayLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    marginBottom: 8,
  },
  keyDisplayBox: {
    backgroundColor: theme.colors.gray100,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
  },
  keyDisplayText: {
    fontSize: 12,
    color: theme.colors.textPrimary,
    fontFamily: 'monospace',
    lineHeight: 18,
  },
  plainTextActions: {
    flexDirection: 'row',
    gap: 12,
  },
  copyButton: {
    flex: 1,
  },
  doneButton: {
    flex: 1,
  },
});
