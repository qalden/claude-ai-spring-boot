import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import { apiClient } from '../client';
import { ENDPOINTS } from '../endpoints';
import { offlineQueue } from '../../utils/offlineQueue';
import type {
  PageResponse,
  ReminderCreateRequest,
  ReminderResponse,
  ReminderUpdateRequest,
  SnoozeRequest,
} from '../types';

export function useReminders(filters?: {
  personId?: number;
  status?: string;
}) {
  return useInfiniteQuery({
    queryKey: ['reminders', filters],
    queryFn: ({ pageParam = 0 }) =>
      apiClient
        .get<PageResponse<ReminderResponse>>(ENDPOINTS.reminders, {
          params: { page: pageParam, size: 20, ...filters },
        })
        .then((r) => r.data),
    initialPageParam: 0,
    getNextPageParam: (last) =>
      last.page + 1 < last.totalPages ? last.page + 1 : undefined,
  });
}

export function useReminder(id: number) {
  return useQuery({
    queryKey: ['reminders', id],
    queryFn: () =>
      apiClient
        .get<ReminderResponse>(ENDPOINTS.reminder(id))
        .then((r) => r.data),
    enabled: id > 0,
  });
}

export function useCreateReminder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: ReminderCreateRequest) =>
      apiClient
        .post<ReminderResponse>(ENDPOINTS.reminders, data)
        .then((r) => r.data),
    onError: async (error: unknown, vars: ReminderCreateRequest) => {
      const err = error as any;
      if (!err.response || err.response.status === 0) {
        await offlineQueue.enqueue({
          method: 'POST',
          url: ENDPOINTS.reminders,
          data: vars,
        });
        Toast.show({
          type: 'info',
          text1: 'Saved offline',
          text2: 'Will sync when connection returns',
        });
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reminders'] }),
    retry: 0,
  });
}

export function useUpdateReminder(reminderId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: ReminderUpdateRequest) =>
      apiClient
        .put<ReminderResponse>(ENDPOINTS.reminder(reminderId), data)
        .then((r) => r.data),
    onMutate: async (newData) => {
      await qc.cancelQueries({ queryKey: ['reminders', reminderId] });
      const prev = qc.getQueryData<ReminderResponse>(['reminders', reminderId]);
      qc.setQueryData(['reminders', reminderId], (old: ReminderResponse) => ({
        ...old,
        ...newData,
      }));
      return { prev };
    },
    onError: async (_err, vars, ctx) => {
      const err = _err as any;
      if (!err.response || err.response.status === 0) {
        await offlineQueue.enqueue({
          method: 'PUT',
          url: ENDPOINTS.reminder(reminderId),
          data: vars,
        });
        Toast.show({
          type: 'info',
          text1: 'Saved offline',
          text2: 'Will sync when connection returns',
        });
      } else if (ctx?.prev) {
        qc.setQueryData(['reminders', reminderId], ctx.prev);
      }
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ['reminders'] });
    },
    retry: 0,
  });
}

export function useSnoozeReminder(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: SnoozeRequest) =>
      apiClient
        .post<ReminderResponse>(ENDPOINTS.reminderSnooze(id), data)
        .then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reminders'] }),
    retry: 0,
  });
}

export function useDeleteReminder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) =>
      apiClient.delete(ENDPOINTS.reminder(id)).then(() => id),
    onError: async (error: unknown, id: number) => {
      const err = error as any;
      if (!err.response || err.response.status === 0) {
        await offlineQueue.enqueue({
          method: 'DELETE',
          url: ENDPOINTS.reminder(id),
        });
        Toast.show({
          type: 'info',
          text1: 'Saved offline',
          text2: 'Will sync when connection returns',
        });
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reminders'] }),
    retry: 0,
  });
}
