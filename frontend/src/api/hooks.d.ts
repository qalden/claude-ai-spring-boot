import type { PersonResponse, PersonRequest, ReminderResponse, ReminderCreateRequest, ReminderUpdateRequest, PageResponse, ApiKeyResponse, CreateApiKeyRequest, CreateApiKeyResponse } from './types';
export declare const usePersons: (page?: number, size?: number, sort?: string) => import("@tanstack/react-query").UseQueryResult<NoInfer<PageResponse<PersonResponse>>, Error>;
export declare const usePerson: (id: number) => import("@tanstack/react-query").UseQueryResult<NoInfer<PersonResponse>, Error>;
export declare const useCreatePerson: () => import("@tanstack/react-query").UseMutationResult<PersonResponse, Error, PersonRequest, unknown>;
export declare const useUpdatePerson: (id: number) => import("@tanstack/react-query").UseMutationResult<PersonResponse, Error, PersonRequest, unknown>;
export declare const useDeletePerson: () => import("@tanstack/react-query").UseMutationResult<void, Error, number, unknown>;
export declare const useReminders: (page?: number, size?: number, personId?: number, status?: string) => import("@tanstack/react-query").UseQueryResult<NoInfer<PageResponse<ReminderResponse>>, Error>;
export declare const useReminder: (id: number) => import("@tanstack/react-query").UseQueryResult<NoInfer<ReminderResponse>, Error>;
export declare const useCreateReminder: () => import("@tanstack/react-query").UseMutationResult<ReminderResponse, Error, ReminderCreateRequest, unknown>;
export declare const useUpdateReminder: (id: number) => import("@tanstack/react-query").UseMutationResult<ReminderResponse, Error, ReminderUpdateRequest, unknown>;
export declare const useDeleteReminder: () => import("@tanstack/react-query").UseMutationResult<void, Error, number, unknown>;
export declare const useApiKeys: (page?: number, size?: number) => import("@tanstack/react-query").UseQueryResult<NoInfer<PageResponse<ApiKeyResponse>>, Error>;
export declare const useCreateApiKey: () => import("@tanstack/react-query").UseMutationResult<CreateApiKeyResponse, Error, CreateApiKeyRequest, unknown>;
export declare const useDeleteApiKey: () => import("@tanstack/react-query").UseMutationResult<void, Error, number, unknown>;
//# sourceMappingURL=hooks.d.ts.map