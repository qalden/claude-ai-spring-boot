import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AxiosInstance, AxiosError } from 'axios';
import { v4 as uuidv4 } from 'uuid';

const QUEUE_KEY = 'mutation_queue';
const MAX_QUEUE_SIZE = 500;

export interface QueuedMutation {
  id: string;
  method: 'POST' | 'PUT' | 'DELETE';
  url: string;
  data?: unknown;
  queuedAt: number;
}

/**
 * Offline-first mutation queue using AsyncStorage.
 * Users can create/update/delete items while offline; mutations are queued
 * and flushed when connection returns.
 */
export const offlineQueue = {
  /**
   * Enqueue a mutation to be executed when connection is restored.
   * Generates a unique ID and records the timestamp.
   * Returns true if successfully enqueued, false on error.
   */
  async enqueue(
    mutation: Omit<QueuedMutation, 'id' | 'queuedAt'>
  ): Promise<boolean> {
    try {
      const queue = await this.getAll();

      // Enforce max queue size with FIFO eviction
      if (queue.length >= MAX_QUEUE_SIZE) {
        console.warn('[OfflineQueue] Queue at capacity, removing oldest mutation');
        queue.shift();
      }

      const newMutation: QueuedMutation = {
        ...mutation,
        id: uuidv4(),
        queuedAt: Date.now(),
      };
      queue.push(newMutation);
      await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
      return true;
    } catch (error) {
      console.error('[OfflineQueue] Error enqueueing mutation:', error);
      return false;
    }
  },

  /**
   * Retrieve all queued mutations from AsyncStorage.
   * Returns empty array if queue doesn't exist or JSON parse fails.
   */
  async getAll(): Promise<QueuedMutation[]> {
    try {
      const queue = await AsyncStorage.getItem(QUEUE_KEY);
      if (!queue) {
        return [];
      }
      return JSON.parse(queue) as QueuedMutation[];
    } catch (error) {
      console.error('[OfflineQueue] Error reading queue:', error);
      return [];
    }
  },

  /**
   * Remove a specific mutation from the queue by ID.
   */
  async remove(id: string): Promise<void> {
    try {
      const queue = await this.getAll();
      const filtered = queue.filter((m) => m.id !== id);
      await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(filtered));
    } catch (error) {
      console.error('[OfflineQueue] Error removing mutation:', error);
    }
  },

  /**
   * Flush all queued mutations in order.
   * Stops on first failure to preserve order for retry on next reconnect.
   * Uses snapshot-based approach to avoid race conditions with concurrent enqueue calls.
   */
  async flush(apiClient: AxiosInstance): Promise<void> {
    // Snapshot queue at start to avoid concurrent modification during iteration
    const allMutations = await this.getAll();

    if (allMutations.length === 0) {
      return;
    }

    console.log(`[OfflineQueue] Flushing ${allMutations.length} queued mutation(s)`);

    const successfulIds: string[] = [];

    for (const mutation of allMutations) {
      try {
        await apiClient.request({
          method: mutation.method,
          url: mutation.url,
          data: mutation.data,
        });

        // Track successful mutations for bulk removal
        successfulIds.push(mutation.id);
        console.log(
          `[OfflineQueue] Flushed mutation ${mutation.id}: ${mutation.method} ${mutation.url}`
        );
      } catch (error) {
        const axiosError = error as AxiosError;
        console.error(
          `[OfflineQueue] Flush failed for mutation ${mutation.id}:`,
          axiosError.message
        );
        // Stop flush loop on failure to preserve order
        break;
      }
    }

    // Single write at end: remove all successfully processed mutations
    if (successfulIds.length > 0) {
      try {
        const remaining = allMutations.filter((m) => !successfulIds.includes(m.id));
        await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(remaining));
      } catch (error) {
        console.error('[OfflineQueue] Error updating queue after flush:', error);
      }
    }
  },
};
