import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { apiClient } from '../client';
import { ENDPOINTS } from '../endpoints';
import type {
  ApiKeyResponse,
  CreateApiKeyRequest,
  CreateApiKeyResponse,
} from '../types';

export function useApiKeys() {
  return useQuery({
    queryKey: ['api-keys'],
    queryFn: () =>
      apiClient
        .get<ApiKeyResponse[]>(ENDPOINTS.apiKeys)
        .then((r) => r.data),
  });
}

export function useCreateApiKey() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateApiKeyRequest) =>
      apiClient
        .post<CreateApiKeyResponse>(ENDPOINTS.apiKeys, data)
        .then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['api-keys'] }),
    retry: 0,
  });
}

export function useRevokeApiKey() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) =>
      apiClient.delete(ENDPOINTS.apiKey(id)),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['api-keys'] }),
    retry: 0,
  });
}
