import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient from './client';
import { ENDPOINTS, buildQueryParams } from './endpoints';
export const usePersons = (page = 0, size = 20, sort = 'createdAt,desc') => {
    return useQuery({
        queryKey: ['persons', page, size, sort],
        queryFn: async () => {
            const params = buildQueryParams({ page, size, sort });
            const response = await apiClient.get(`${ENDPOINTS.PERSONS}${params}`);
            return response.data;
        },
        staleTime: 1000 * 60 * 5,
    });
};
export const usePerson = (id) => {
    return useQuery({
        queryKey: ['person', id],
        queryFn: async () => {
            const response = await apiClient.get(ENDPOINTS.PERSON_DETAIL(id));
            return response.data;
        },
        enabled: !!id,
        staleTime: 1000 * 60 * 5,
    });
};
export const useCreatePerson = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data) => {
            const response = await apiClient.post(ENDPOINTS.PERSONS, data);
            return response.data;
        },
        onSuccess: (newPerson) => {
            queryClient.invalidateQueries({ queryKey: ['persons'] });
            queryClient.setQueryData(['person', newPerson.id], newPerson);
        },
    });
};
export const useUpdatePerson = (id) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data) => {
            const response = await apiClient.put(ENDPOINTS.PERSON_DETAIL(id), data);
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
        mutationFn: async (id) => {
            await apiClient.delete(ENDPOINTS.PERSON_DETAIL(id));
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['persons'] });
        },
    });
};
export const useReminders = (page = 0, size = 20, personId, status) => {
    return useQuery({
        queryKey: ['reminders', page, size, personId, status],
        queryFn: async () => {
            const params = buildQueryParams({ page, size, personId, status });
            const response = await apiClient.get(`${ENDPOINTS.REMINDERS}${params}`);
            return response.data;
        },
        staleTime: 1000 * 60 * 5,
    });
};
export const useReminder = (id) => {
    return useQuery({
        queryKey: ['reminder', id],
        queryFn: async () => {
            const response = await apiClient.get(ENDPOINTS.REMINDER_DETAIL(id));
            return response.data;
        },
        enabled: !!id,
        staleTime: 1000 * 60 * 5,
    });
};
export const useCreateReminder = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data) => {
            const response = await apiClient.post(ENDPOINTS.REMINDERS, data);
            return response.data;
        },
        onSuccess: (newReminder) => {
            queryClient.invalidateQueries({ queryKey: ['reminders'] });
            queryClient.setQueryData(['reminder', newReminder.id], newReminder);
        },
    });
};
export const useUpdateReminder = (id) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data) => {
            const response = await apiClient.put(ENDPOINTS.REMINDER_DETAIL(id), data);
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
        mutationFn: async (id) => {
            await apiClient.delete(ENDPOINTS.REMINDER_DETAIL(id));
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['reminders'] });
        },
    });
};
export const useApiKeys = (page = 0, size = 20) => {
    return useQuery({
        queryKey: ['apiKeys', page, size],
        queryFn: async () => {
            const params = buildQueryParams({ page, size });
            const response = await apiClient.get(`${ENDPOINTS.API_KEYS}${params}`);
            return response.data;
        },
        staleTime: 1000 * 60 * 5,
    });
};
export const useCreateApiKey = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data) => {
            const response = await apiClient.post(ENDPOINTS.API_KEYS, data);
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
        mutationFn: async (id) => {
            await apiClient.delete(ENDPOINTS.API_KEY_DETAIL(id));
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['apiKeys'] });
        },
    });
};
//# sourceMappingURL=hooks.js.map