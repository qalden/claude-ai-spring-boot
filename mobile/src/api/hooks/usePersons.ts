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
  PersonRequest,
  PersonResponse,
  PersonBatchRequest,
  PersonBatchResult,
} from '../types';

export function usePersons(search?: string) {
  return useInfiniteQuery({
    queryKey: ['persons', search],
    queryFn: ({ pageParam = 0 }) =>
      apiClient
        .get<PageResponse<PersonResponse>>(ENDPOINTS.persons, {
          params: { page: pageParam, size: 20, ...(search ? { search } : {}) },
        })
        .then((r) => r.data),
    initialPageParam: 0,
    getNextPageParam: (last) =>
      last.page + 1 < last.totalPages ? last.page + 1 : undefined,
  });
}

export function usePerson(id: number) {
  return useQuery({
    queryKey: ['persons', id],
    queryFn: () =>
      apiClient.get<PersonResponse>(ENDPOINTS.person(id)).then((r) => r.data),
  });
}

export function useCreatePerson() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: PersonRequest) =>
      apiClient
        .post<PersonResponse>(ENDPOINTS.persons, data)
        .then((r) => r.data),
    onError: async (error: unknown, vars: PersonRequest) => {
      const err = error as any;
      if (!err.response || err.response.status === 0) {
        await offlineQueue.enqueue({
          method: 'POST',
          url: ENDPOINTS.persons,
          data: vars,
        });
        Toast.show({
          type: 'info',
          text1: 'Saved offline',
          text2: 'Will sync when connection returns',
        });
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['persons'] }),
    retry: 0,
  });
}

export function useUpdatePerson(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: PersonRequest) =>
      apiClient
        .put<PersonResponse>(ENDPOINTS.person(id), data)
        .then((r) => r.data),
    onError: async (error: unknown, vars: PersonRequest) => {
      const err = error as any;
      if (!err.response || err.response.status === 0) {
        await offlineQueue.enqueue({
          method: 'PUT',
          url: ENDPOINTS.person(id),
          data: vars,
        });
        Toast.show({
          type: 'info',
          text1: 'Saved offline',
          text2: 'Will sync when connection returns',
        });
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['persons'] });
      qc.invalidateQueries({ queryKey: ['persons', id] });
    },
    retry: 0,
  });
}

export function useDeletePerson() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiClient.delete(ENDPOINTS.person(id)),
    onError: async (error: unknown, personId: number) => {
      const err = error as any;
      if (!err.response || err.response.status === 0) {
        await offlineQueue.enqueue({
          method: 'DELETE',
          url: ENDPOINTS.person(personId),
        });
        Toast.show({
          type: 'info',
          text1: 'Saved offline',
          text2: 'Will sync when connection returns',
        });
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['persons'] }),
    retry: 0,
  });
}

export function useBatchImportPersons() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: PersonBatchRequest) =>
      apiClient
        .post<PersonBatchResult>(ENDPOINTS.personsBatch, data)
        .then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['persons'] }),
    retry: 0,
  });
}
