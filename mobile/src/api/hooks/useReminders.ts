import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { apiClient } from '../client';
import { ENDPOINTS } from '../endpoints';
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
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reminders'] }),
    retry: 0,
  });
}

export function useUpdateReminder(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: ReminderUpdateRequest) =>
      apiClient
        .put<ReminderResponse>(ENDPOINTS.reminder(id), data)
        .then((r) => r.data),
    onMutate: async (newData) => {
      await qc.cancelQueries({ queryKey: ['reminders', id] });
      const prev = qc.getQueryData<ReminderResponse>(['reminders', id]);
      qc.setQueryData(['reminders', id], (old: ReminderResponse) => ({
        ...old,
        ...newData,
      }));
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(['reminders', id], ctx.prev);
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
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reminders'] }),
    retry: 0,
  });
}
