import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AxiosInstance, AxiosError } from 'axios';

const QUEUE_KEY = 'mutation_queue';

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
   */
  async enqueue(
    mutation: Omit<QueuedMutation, 'id' | 'queuedAt'>
  ): Promise<void> {
    try {
      const queue = await this.getAll();
      const newMutation: QueuedMutation = {
        ...mutation,
        id: Math.random().toString(36).slice(2),
        queuedAt: Date.now(),
      };
      queue.push(newMutation);
      await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
    } catch (error) {
      console.error('[OfflineQueue] Error enqueueing mutation:', error);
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
   * On success, removes mutation from queue.
   */
  async flush(apiClient: AxiosInstance): Promise<void> {
    const queue = await this.getAll();

    if (queue.length === 0) {
      return;
    }

    console.log(`[OfflineQueue] Flushing ${queue.length} queued mutation(s)`);

    for (const mutation of queue) {
      try {
        await apiClient.request({
          method: mutation.method,
          url: mutation.url,
          data: mutation.data,
        });

        // Success: remove from queue
        await this.remove(mutation.id);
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
  },
};
