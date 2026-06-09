import { useMutation } from '@tanstack/react-query';
import { apiClient } from '../client';
import { ENDPOINTS } from '../endpoints';
import type { DeviceRegistration } from '../types';

export function useRegisterDevice() {
  return useMutation({
    mutationFn: (data: DeviceRegistration) =>
      apiClient.post(ENDPOINTS.devices, data),
    retry: 2,
  });
}

export function useUnregisterDevice() {
  return useMutation({
    mutationFn: (pushToken: string) =>
      apiClient.delete(ENDPOINTS.device(pushToken)),
    retry: 0,
  });
}
