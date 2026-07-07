import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Button, Dialog, Portal } from 'react-native-paper';
// @ts-ignore
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuth } from '../../auth/useAuth';
import { getAvatarColor, getInitials } from '../../utils/avatarColor';
import { theme } from '../../config/theme';

type ProfileScreenProps = NativeStackScreenProps<any, 'Profile'>;

export function ProfileScreen({ navigation }: ProfileScreenProps) {
  const { signOut, user } = useAuth();
  const [signOutDialogVisible, setSignOutDialogVisible] = useState(false);

  const handleSignOut = async () => {
    setSignOutDialogVisible(false);
    try {
      await signOut();
    } catch (err) {
      Alert.alert('Error', 'Failed to sign out. Please try again.');
    }
  };

  if (!user) {
    return (
      <View style={styles.centerContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  const avatarBgColor = getAvatarColor(`${user.preferred_username}`);
  const initials = getInitials(
    user.preferred_username.split('.')[0] ?? 'U',
    user.preferred_username.split('.')[1] ?? 'S'
  );

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.avatarSection}>
          <View
            style={[
              styles.avatar,
              { backgroundColor: avatarBgColor },
            ]}
          >
            <Text style={styles.initials}>{initials}</Text>
          </View>
          <Text style={styles.username}>{user.preferred_username}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Information</Text>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Email</Text>
            <Text style={styles.value}>{user.email}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Tenant</Text>
            <Text style={styles.value}>{user.tenant ?? 'Unknown'}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigation.navigate('NotificationSettings')}
          >
            <Ionicons
              name="notifications"
              size={24}
              color={theme.colors.primary}
              style={styles.menuIcon}
            />
            <View style={styles.menuContent}>
              <Text style={styles.menuLabel}>Notification Settings</Text>
              <Text style={styles.menuDesc}>Configure sound preferences</Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={24}
              color={theme.colors.neutral}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigation.navigate('ApiKeys')}
          >
            <Ionicons
              name="key"
              size={24}
              color={theme.colors.primary}
              style={styles.menuIcon}
            />
            <View style={styles.menuContent}>
              <Text style={styles.menuLabel}>API Keys</Text>
              <Text style={styles.menuDesc}>Manage your API keys</Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={24}
              color={theme.colors.neutral}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Button
            mode="contained"
            onPress={() => setSignOutDialogVisible(true)}
            style={styles.signOutButton}
            buttonColor={theme.colors.danger}
          >
            Sign Out
          </Button>
        </View>
      </ScrollView>

      <Portal>
        <Dialog
          visible={signOutDialogVisible}
          onDismiss={() => setSignOutDialogVisible(false)}
        >
          <Dialog.Title>Sign Out?</Dialog.Title>
          <Dialog.Content>
            <Text>You'll need to log back in to access your account.</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setSignOutDialogVisible(false)}>
              Cancel
            </Button>
            <Button
              onPress={handleSignOut}
              textColor={theme.colors.danger}
            >
              Sign Out
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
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
  scrollContent: {
    paddingTop: 16,
    paddingBottom: 32,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  initials: {
    color: theme.colors.surface,
    fontWeight: '700',
    fontSize: 32,
  },
  username: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.textPrimary,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    textTransform: 'uppercase',
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  infoRow: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray100,
  },
  label: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  value: {
    fontSize: 15,
    color: theme.colors.textPrimary,
    fontWeight: '500',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    marginBottom: 8,
    backgroundColor: theme.colors.surfaceLight,
    borderRadius: 8,
  },
  menuIcon: {
    marginRight: 12,
  },
  menuContent: {
    flex: 1,
  },
  menuLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    marginBottom: 2,
  },
  menuDesc: {
    fontSize: 13,
    color: theme.colors.textTertiary,
  },
  signOutButton: {
    marginTop: 8,
  },
});
