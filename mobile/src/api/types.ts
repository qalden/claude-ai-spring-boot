export type Gender = 'MALE' | 'FEMALE' | 'OTHER';
export type ReminderStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED';
export type ReminderPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface PersonRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  birthDate?: string;
  gender?: Gender;
  street?: string;
  city?: string;
  country?: string;
  zipCode?: string;
}

export interface PersonResponse extends PersonRequest {
  id: number;
  createdAt: string;
  updatedAt: string;
}

export interface PersonSummary {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

export interface ReminderCreateRequest {
  title: string;
  description?: string;
  remindAt: string;
  priority?: ReminderPriority;
  personId: number;
}

export interface ReminderUpdateRequest {
  title: string;
  description?: string;
  remindAt: string;
  priority?: ReminderPriority;
  status?: ReminderStatus;
}

export interface ReminderResponse {
  id: number;
  title: string;
  description?: string;
  remindAt: string;
  snoozedUntil?: string;
  status: ReminderStatus;
  priority: ReminderPriority;
  person: PersonSummary;
  createdAt: string;
  updatedAt: string;
}

export interface SnoozeRequest {
  snoozedUntil: string;
}

export interface CreateApiKeyRequest {
  label: string;
}

export interface CreateApiKeyResponse {
  id: number;
  keyId: string;
  plaintext: string;
  label: string;
  createdAt: string;
}

export interface ApiKeyResponse {
  id: number;
  keyId: string;
  label: string;
  createdAt: string;
  revokedAt?: string;
}

export interface DeviceRegistration {
  pushToken: string;
  platform: 'IOS' | 'ANDROID';
}

export interface NotificationPreference {
  defaultSound: string;
  soundLow: string;
  soundMedium: string;
  soundHigh: string;
}

export interface PersonBatchRequest {
  persons: PersonRequest[];
}

export interface PersonBatchResult {
  imported: PersonResponse[];
  duplicates: { index: number; email: string }[];
  invalid: { index: number; errors: Record<string, string> }[];
}

export interface ProblemDetail {
  type: string;
  title: string;
  status: number;
  detail: string;
  errors?: Record<string, string>;
  error_id?: string;
}
