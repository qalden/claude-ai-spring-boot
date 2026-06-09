import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { apiClient } from '../client';
import { ENDPOINTS } from '../endpoints';
import type { NotificationPreference } from '../types';

export function useNotificationPrefs() {
  return useQuery({
    queryKey: ['preferences', 'notifications'],
    queryFn: () =>
      apiClient
        .get<NotificationPreference>(ENDPOINTS.notificationPrefs)
        .then((r) => r.data),
  });
}

export function useUpdateNotificationPrefs() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: NotificationPreference) =>
      apiClient
        .put<NotificationPreference>(ENDPOINTS.notificationPrefs, data)
        .then((r) => r.data),
    onSuccess: () =>
      qc.invalidateQueries({
        queryKey: ['preferences', 'notifications'],
      }),
    retry: 0,
  });
}
