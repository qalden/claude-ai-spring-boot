import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient from './client';
import { ENDPOINTS, buildQueryParams } from './endpoints';
import type {
  PersonResponse,
  PersonRequest,
  ReminderResponse,
  ReminderCreateRequest,
  ReminderUpdateRequest,
  PageResponse,
  ApiKeyResponse,
  CreateApiKeyRequest,
  CreateApiKeyResponse,
} from './types';

export const usePersons = (page: number = 0, size: number = 20, sort: string = 'createdAt,desc') => {
  return useQuery({
    queryKey: ['persons', page, size, sort],
    queryFn: async () => {
      const params = buildQueryParams({ page, size, sort });
      const response = await apiClient.get<PageResponse<PersonResponse>>(
        `${ENDPOINTS.PERSONS}${params}`
      );
      return response.data;
    },
    staleTime: 1000 * 60 * 5,
  });
};

export const usePerson = (id: number) => {
  return useQuery({
    queryKey: ['person', id],
    queryFn: async () => {
      const response = await apiClient.get<PersonResponse>(ENDPOINTS.PERSON_DETAIL(id));
      return response.data;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });
};

export const useCreatePerson = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: PersonRequest) => {
      const response = await apiClient.post<PersonResponse>(ENDPOINTS.PERSONS, data);
      return response.data;
    },
    onSuccess: (newPerson) => {
      queryClient.invalidateQueries({ queryKey: ['persons'] });
      queryClient.setQueryData(['person', newPerson.id], newPerson);
    },
  });
};

export const useUpdatePerson = (id: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: PersonRequest) => {
      const response = await apiClient.put<PersonResponse>(ENDPOINTS.PERSON_DETAIL(id), data);
      return response.data;
    },
    onSuccess: (updatedPerson) => {
      queryClient.setQueryData(['person', id], updatedPerson);
      queryClient.invalidateQueries({ queryKey: ['persons'] });
    },
  });
};

export const useDeletePerson = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await apiClient.delete(ENDPOINTS.PERSON_DETAIL(id));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['persons'] });
    },
  });
};

export const useReminders = (page: number = 0, size: number = 20, personId?: number, status?: string) => {
  return useQuery({
    queryKey: ['reminders', page, size, personId, status],
    queryFn: async () => {
      const params = buildQueryParams({ page, size, personId, status });
      const response = await apiClient.get<PageResponse<ReminderResponse>>(
        `${ENDPOINTS.REMINDERS}${params}`
      );
      return response.data;
    },
    staleTime: 1000 * 60 * 5,
  });
};

export const useReminder = (id: number) => {
  return useQuery({
    queryKey: ['reminder', id],
    queryFn: async () => {
      const response = await apiClient.get<ReminderResponse>(ENDPOINTS.REMINDER_DETAIL(id));
      return response.data;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });
};

export const useCreateReminder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: ReminderCreateRequest) => {
      const response = await apiClient.post<ReminderResponse>(ENDPOINTS.REMINDERS, data);
      return response.data;
    },
    onSuccess: (newReminder) => {
      queryClient.invalidateQueries({ queryKey: ['reminders'] });
      queryClient.setQueryData(['reminder', newReminder.id], newReminder);
    },
  });
};

export const useUpdateReminder = (id: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: ReminderUpdateRequest) => {
      const response = await apiClient.put<ReminderResponse>(ENDPOINTS.REMINDER_DETAIL(id), data);
      return response.data;
    },
    onSuccess: (updatedReminder) => {
      queryClient.setQueryData(['reminder', id], updatedReminder);
      queryClient.invalidateQueries({ queryKey: ['reminders'] });
    },
  });
};

export const useDeleteReminder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await apiClient.delete(ENDPOINTS.REMINDER_DETAIL(id));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reminders'] });
    },
  });
};

export const useApiKeys = (page: number = 0, size: number = 20) => {
  return useQuery({
    queryKey: ['apiKeys', page, size],
    queryFn: async () => {
      const params = buildQueryParams({ page, size });
      const response = await apiClient.get<PageResponse<ApiKeyResponse>>(
        `${ENDPOINTS.API_KEYS}${params}`
      );
      return response.data;
    },
    staleTime: 1000 * 60 * 5,
  });
};

export const useCreateApiKey = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateApiKeyRequest) => {
      const response = await apiClient.post<CreateApiKeyResponse>(ENDPOINTS.API_KEYS, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['apiKeys'] });
    },
  });
};

export const useDeleteApiKey = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await apiClient.delete(ENDPOINTS.API_KEY_DETAIL(id));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['apiKeys'] });
    },
  });
};
