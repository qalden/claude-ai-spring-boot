export interface PersonRequest {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    birthDate?: string;
    gender?: 'MALE' | 'FEMALE' | 'OTHER';
    street?: string;
    city?: string;
    country?: string;
    zipCode?: string;
}
export interface PersonResponse {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    birthDate?: string;
    gender?: 'MALE' | 'FEMALE' | 'OTHER';
    street?: string;
    city?: string;
    country?: string;
    zipCode?: string;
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
    priority?: 'LOW' | 'MEDIUM' | 'HIGH';
    personId: number;
}
export interface ReminderUpdateRequest {
    title: string;
    description?: string;
    remindAt: string;
    priority?: 'LOW' | 'MEDIUM' | 'HIGH';
    status?: 'PENDING' | 'COMPLETED' | 'CANCELLED';
}
export interface ReminderResponse {
    id: number;
    title: string;
    description?: string;
    remindAt: string;
    status: 'PENDING' | 'COMPLETED' | 'CANCELLED';
    priority: 'LOW' | 'MEDIUM' | 'HIGH';
    person: PersonSummary;
    createdAt: string;
    updatedAt: string;
}
export interface PageResponse<T> {
    content: T[];
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
}
export interface ProblemDetail {
    type: string;
    title: string;
    status: number;
    detail: string;
    errors?: Record<string, string>;
    error_id?: string;
}
export interface ApiKeyResponse {
    id: number;
    keyId: string;
    label: string;
    createdAt: string;
    revokedAt?: string;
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
//# sourceMappingURL=types.d.ts.map