import React, { useState, useCallback, useMemo } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { Searchbar, FAB, Menu } from 'react-native-paper';
// @ts-ignore
import { Ionicons } from '@expo/vector-icons';
import { useDebouncedCallback } from 'use-debounce';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { usePersons } from '../../api/hooks/usePersons';
import { OfflineBanner } from '../../components/common/OfflineBanner';
import { EmptyState } from '../../components/common/EmptyState';
import { getAvatarColor, getInitials } from '../../utils/avatarColor';
import type { PersonResponse } from '../../api/types';
import { theme } from '../../config/theme';

type ContactListScreenProps = NativeStackScreenProps<any, 'ContactList'>;

export function ContactListScreen({
  navigation,
}: ContactListScreenProps) {
  const [menuVisible, setMenuVisible] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const debouncedSetSearch = useDebouncedCallback(
    (value: string) => setDebouncedSearch(value),
    300
  );

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearch(value);
      debouncedSetSearch(value);
    },
    [debouncedSetSearch]
  );

  const {
    data,
    isLoading,
    isRefetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = usePersons(debouncedSearch || undefined);

  const persons = useMemo(
    () => data?.pages.flatMap((p) => p.content) ?? [],
    [data]
  );

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const renderItem = ({ item }: { item: PersonResponse }) => {
    const avatarBgColor = getAvatarColor(
      `${item.firstName} ${item.lastName}`
    );
    const initials = getInitials(item.firstName, item.lastName);

    return (
      <TouchableOpacity
        style={styles.row}
        onPress={() =>
          navigation.navigate('ContactDetail', { id: item.id })
        }
        activeOpacity={0.7}
      >
        <View
          style={[styles.avatar, { backgroundColor: avatarBgColor }]}
        >
          <Text style={styles.initials}>{initials}</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.name}>
            {item.firstName} {item.lastName}
          </Text>
          <Text style={styles.email}>{item.email}</Text>
          {item.phone && <Text style={styles.phone}>{item.phone}</Text>}
        </View>
      </TouchableOpacity>
    );
  };

  const renderFooter = () => {
    if (!isFetchingNextPage) return null;
    return (
      <View style={styles.loadMoreContainer}>
        <ActivityIndicator size="small" color={theme.colors.primary} />
        <Text style={styles.loadMore}>Loading more...</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <OfflineBanner />
      <View style={styles.headerBar}>
        <Searchbar
          placeholder="Search contacts..."
          onChangeText={handleSearchChange}
          value={search}
          style={styles.search}
        />
        <Menu
          visible={menuVisible}
          onDismiss={() => setMenuVisible(false)}
          anchor={
            <TouchableOpacity
              onPress={() => setMenuVisible(true)}
              style={styles.menuButton}
            >
              <Ionicons name="ellipsis-vertical" size={24} color={theme.colors.textPrimary} />
            </TouchableOpacity>
          }
        >
          <Menu.Item
            onPress={() => {
              setMenuVisible(false);
              navigation.navigate('ContactImport');
            }}
            title="Import from Device"
          />
        </Menu>
      </View>

      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : persons.length === 0 ? (
        <EmptyState
          icon="contacts"
          title="No Contacts"
          description={
            search
              ? 'No contacts match your search.'
              : 'No contacts yet. Tap the + button to add one.'
          }
        />
      ) : (
        <FlatList
          data={persons}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.3}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => refetch()}
            />
          }
          ListFooterComponent={renderFooter}
          scrollEnabled
        />
      )}

      <FAB
        icon="plus"
        onPress={() => navigation.navigate('ContactCreate')}
        style={styles.fab}
      />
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
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 8,
  },
  search: {
    flex: 1,
    margin: 8,
  },
  menuButton: {
    padding: 8,
  },
  row: {
    flexDirection: 'row',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray100,
    alignItems: 'center',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  initials: {
    color: theme.colors.surface,
    fontWeight: '700',
    fontSize: 16,
  },
  info: {
    marginLeft: 12,
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    marginBottom: 2,
  },
  email: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 2,
  },
  phone: {
    fontSize: 12,
    color: theme.colors.textTertiary,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
  },
  loadMoreContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
  },
  loadMore: {
    textAlign: 'center',
    padding: 12,
    color: theme.colors.textTertiary,
    marginLeft: 8,
  },
});
