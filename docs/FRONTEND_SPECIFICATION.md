# Person API Frontend Specification v1.0

**Status:** Ready for Implementation  
**Target:** React 18+ with TypeScript  
**Backend Version:** v1.0.13 (Spring Boot 3.4.4)  
**Last Updated:** 2026-06-04

---

## 1. EXECUTIVE SUMMARY

Build a **professional, intuitive, production-ready web frontend** for the Person API—a multi-tenant contact and reminder management system. The frontend must enable users to:

1. **Manage Contacts**: Create, view, update, delete persons with rich address information
2. **Create Reminders**: Schedule reminders for specific contacts with state-based workflows
3. **Track Progress**: Monitor reminder status (PENDING → COMPLETED/CANCELLED)
4. **Control Privacy**: Ensure strict owner-scoped access (users see only their own data)
5. **Handle Errors Gracefully**: RFC-7807 error responses with clear user feedback

**Key Principles:**
- **Type-Safe**: Full TypeScript, no `any` types
- **Accessible**: WCAG 2.1 AA compliance, semantic HTML
- **Responsive**: Mobile-first design, tablet/desktop support
- **Performant**: <2.5s Largest Contentful Paint (LCP), lazy loading
- **Tested**: Unit + integration tests, snapshot tests for components
- **Secure**: XSS/CSRF protection, secure token handling, no secrets in code
- **User-Centered**: Clear mental models, progressive disclosure, error prevention

---

## 2. TECHNICAL ARCHITECTURE

### 2.1 Tech Stack

```
Frontend Framework:     React 18.2+ with TypeScript
State Management:       TanStack Query (React Query) v5+
Styling:                Tailwind CSS 3.4+ or styled-components
Form Library:           React Hook Form v7+ with Zod validation
HTTP Client:            TanStack Query (built-in) + Axios
Auth:                   Custom JWT handler (no external auth lib)
Routing:                React Router v6+
UI Components:          Headless UI + custom components (no bloated component libs)
Testing:                Vitest + React Testing Library
Build:                  Vite with TypeScript
API Type Gen:           TypeScript types manually maintained in sync with backend
```

**Rationale:**
- TanStack Query: Server state management (caching, refetching, optimistic updates)
- React Hook Form + Zod: Simple, composable form validation without bundle bloat
- Tailwind: Utility-first CSS, predictable styling, small production bundle
- Vite: Fast HMR, minimal configuration, standard ESM build

### 2.2 Project Structure

```
src/
├── api/                           # HTTP client & type definitions
│   ├── client.ts                 # Axios instance with auth interceptor
│   ├── endpoints.ts              # Endpoint constants & URL builders
│   ├── hooks.ts                  # TanStack Query hooks (usePersons, useCreateReminder, etc.)
│   └── types.ts                  # TypeScript types/interfaces for all DTOs
├── auth/                          # Authentication & security
│   ├── AuthContext.tsx           # JWT token management, login/logout
│   ├── ProtectedRoute.tsx        # Route guard, redirect to login
│   └── useAuth.ts                # Hook: current user, token, logout
├── components/                    # Reusable UI components
│   ├── layout/
│   │   ├── MainLayout.tsx        # Header, sidebar, footer
│   │   ├── PageHeader.tsx        # Page title + breadcrumbs
│   │   └── LoadingSpinner.tsx    # Loading state
│   ├── forms/
│   │   ├── PersonForm.tsx        # Create/edit person (reusable)
│   │   ├── ReminderForm.tsx      # Create/edit reminder (reusable)
│   │   └── FormFieldError.tsx    # Validation error display
│   ├── lists/
│   │   ├── PersonList.tsx        # Table with pagination, sort, filtering
│   │   ├── ReminderList.tsx      # Table with status badges
│   │   └── Pagination.tsx        # Reusable pagination controls
│   ├── cards/
│   │   ├── PersonCard.tsx        # Contact summary card
│   │   └── ReminderCard.tsx      # Reminder summary card
│   ├── modals/
│   │   ├── ConfirmDialog.tsx     # Confirmation before delete
│   │   ├── ErrorDialog.tsx       # Error message modal
│   │   └── SuccessToast.tsx      # Success notification
│   └── common/
│       ├── Button.tsx            # Styled button (primary, secondary, danger)
│       ├── Badge.tsx             # Status/priority badges
│       └── EmptyState.tsx        # No data message
├── features/                      # Feature-specific pages & hooks
│   ├── persons/
│   │   ├── PersonListPage.tsx    # /persons route
│   │   ├── PersonDetailPage.tsx  # /persons/:id route
│   │   ├── PersonCreatePage.tsx  # /persons/new route
│   │   └── usePersonMutations.ts # Delete, update mutations
│   ├── reminders/
│   │   ├── ReminderListPage.tsx  # /reminders route
│   │   ├── ReminderDetailPage.tsx
│   │   ├── ReminderCreatePage.tsx
│   │   └── useReminderMutations.ts
│   └── dashboard/
│       └── DashboardPage.tsx     # Home/overview
├── hooks/                         # Custom React hooks
│   ├── useQuery.ts               # Custom query hook wrapper
│   ├── usePagination.ts          # Pagination state management
│   ├── useErrorHandler.ts        # Error parsing & toast display
│   └── useLocalStorage.ts        # Persist user preferences
├── lib/                           # Utility functions
│   ├── api-errors.ts             # Error code mapping, user messages
│   ├── datetime.ts               # Date/time formatting & parsing
│   ├── validation.ts             # Zod schemas for forms
│   ├── constants.ts              # App-wide constants
│   └── cn.ts                     # Classname utility (clsx)
├── styles/
│   ├── globals.css               # Tailwind + custom CSS variables
│   └── theme.ts                  # Color/spacing configuration
├── App.tsx                        # Root component, router setup
├── main.tsx                       # Entry point
└── vite-env.d.ts                 # Vite + TypeScript config

tests/
├── unit/                          # Unit tests for utilities
├── components/                    # Component snapshot & logic tests
└── integration/                   # API integration tests
```

---

## 3. COMPONENT HIERARCHY & DESIGN

### 3.1 Layout Components

**MainLayout.tsx**
```tsx
<MainLayout>
  <Header>
    <Logo />
    <Navigation />
    <UserMenu />
  </Header>
  <Sidebar>
    <NavItem path="/persons">Contacts</NavItem>
    <NavItem path="/reminders">Reminders</NavItem>
    <NavItem path="/dashboard">Dashboard</NavItem>
  </Sidebar>
  <MainContent>
    {children}
  </MainContent>
  <Footer />
</MainLayout>
```

**Design Principles:**
- Sticky header with user initials + logout button
- Left sidebar (collapsible on mobile)
- Breadcrumb trail under page header
- Toast notifications in top-right corner (success, error, info)

### 3.2 List & Pagination Components

**PersonListPage.tsx**
- **Features:**
  - Table with columns: Name, Email, Phone, Created Date, Actions (Edit/Delete)
  - Toolbar: Search by name/email, sort dropdown, "New Contact" button
  - Pagination controls: Previous/Next, current page, items per page selector
  - Status indicators: Loading spinner while fetching, "No contacts yet" empty state
  - Edit/Delete actions: Inline buttons in table, confirmation dialog for delete
  - Mobile view: Stack as cards instead of table
  
- **Behavior:**
  - Debounced search (300ms) triggers API call
  - Sort dropdown updates `?sort=name,asc` query parameter
  - Page changes via "Previous/Next" buttons or direct page input
  - Select page size: 20, 50, 100 (persisted in localStorage)
  - Optimistic delete: Remove from cache immediately, revert on error

**ReminderListPage.tsx**
- **Features:**
  - Table with columns: Title, Person, Status (badge), Priority, Remind At, Actions
  - Status badges: PENDING (blue), COMPLETED (green), CANCELLED (gray)
  - Priority indicators: LOW (neutral), MEDIUM (warning), HIGH (danger)
  - Toolbar: Filter by status, filter by person, sort dropdown, "New Reminder" button
  - Pagination: Same as PersonListPage
  
- **Behavior:**
  - Filter by status: PENDING, COMPLETED, CANCELLED (default: PENDING)
  - Filter by person: Dropdown of owned contacts
  - Sort by: Created date, remind date, status
  - Status transition on click: PENDING → mark complete/cancel via inline actions
  - Mobile: Card view with status badge and action buttons

### 3.3 Form Components

**PersonForm.tsx** (Reusable create/edit)
```tsx
<PersonForm 
  initialData={person}  // Optional: if editing
  onSubmit={(data) => { /* POST or PUT */ }}
  isLoading={false}
/>
```

**Fields:**
- First Name* (required, 1-100 chars)
- Last Name* (required, 1-100 chars)
- Email* (required, valid email)
- Phone (optional, 1-30 chars)
- Birth Date (optional, date picker)
- Gender (optional, dropdown: Male/Female/Other)
- Address Group (collapsible):
  - Street (optional, max 255 chars)
  - City (optional, 1-100 chars)
  - Country (optional, ISO 3166-1 alpha-2 dropdown)
  - Zip Code (optional, 5-10 digits)

**Validation:**
- Name fields: Alphanumeric + spaces, hyphens, dots, commas, apostrophes
- Email: RFC-compliant email format
- Country: 2-letter ISO code
- Zip Code: 5-10 digits (regex: `^\d{5,10}$`)
- Backend errors: Display field-level error messages below fields
- Prevent form submission while loading

**ReminderForm.tsx** (Reusable create/edit)
```tsx
<ReminderForm 
  initialData={reminder}     // Optional
  personId={personId}        // Required for create
  onSubmit={(data) => { /* POST or PUT */ }}
/>
```

**Fields:**
- Title* (required, 1-255 chars)
- Description (optional, max 2000 chars, textarea)
- Remind At* (required, datetime picker, future only)
- Priority (optional, dropdown: Low/Medium/High)
- Status (optional, radio: Pending/Completed/Cancelled) — only on edit
- Person (required, searchable dropdown showing name + email)

**Validation:**
- Title: Required, non-empty
- Remind At: Must be in future (client-side validation + backend check)
- Person: Must be owned by current user (dropdown is pre-filtered)
- Status transitions: Validate state machine rules before submission
  - Cannot mark COMPLETED or CANCELLED if already COMPLETED
  - Cannot revert to PENDING

**FormFieldError.tsx**
- Display beneath field
- Red text, icon
- Aria-live region for screen readers

### 3.4 Detail Pages

**PersonDetailPage.tsx** (`/persons/:id`)
- **Header:** Name, email, phone (with copy buttons)
- **Address Block:** Formatted address or "No address on file"
- **Additional Info:** Birth date, gender (if provided)
- **Tabs:**
  - Overview (as above)
  - Reminders (list of reminders for this person)
  - History (audit: created/updated dates + user)
- **Actions:** Edit button (opens form in modal), Delete button
- **Reminders List:**
  - All reminders for this person
  - Inline status change (PENDING → Complete/Cancel)
  - Delete individual reminder

**ReminderDetailPage.tsx** (`/reminders/:id`)
- **Header:** Title, priority badge, status badge
- **Content:**
  - Description (if any)
  - Person link (clickable, goes to person detail)
  - Remind At (formatted as "in 3 days at 2:00 PM")
  - Priority, Status
  - Created/Updated dates
- **Actions:** Edit button, Delete button, Status action buttons
- **Status Actions:**
  - If PENDING: "Mark as Done" button (→ COMPLETED) and "Cancel" button
  - If COMPLETED: Show "Completed on [date]"
  - If CANCELLED: Show "Cancelled on [date]"

### 3.5 Modal & Dialog Components

**ConfirmDialog.tsx**
- Title, description, danger level
- Cancel and Confirm buttons
- Escape key closes (unless operation in progress)
- Usage: "Delete this person? This action cannot be undone."

**ErrorDialog.tsx**
- Parse RFC-7807 `ProblemDetail` response
- Title: "Error occurred"
- Display: Main error message + field-level errors (if any)
- Retry button (for network errors)
- Close button

**SuccessToast.tsx**
- Auto-dismiss after 4 seconds
- Green background, checkmark icon
- Message: "Contact created", "Reminder updated", etc.
- Close button (explicit dismiss)

---

## 4. API INTEGRATION LAYER

### 4.1 API Client Setup

**api/client.ts**
```typescript
import axios, { AxiosInstance, AxiosError } from 'axios';
import { API_BASE_URL } from '@/lib/constants';
import { useAuth } from '@/auth/useAuth';

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,  // e.g., 'http://localhost:8080/api'
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
});

// Request interceptor: Add JWT to Authorization header
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: Handle 401, refresh token if needed
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Clear token, redirect to login
      localStorage.removeItem('access_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;
```

**Rationale:** Centralized token management, automatic auth failures redirect.

### 4.2 Endpoint Definitions

**api/endpoints.ts**
```typescript
export const ENDPOINTS = {
  PERSONS: '/persons',
  PERSON_DETAIL: (id: number) => `/persons/${id}`,
  REMINDERS: '/reminders',
  REMINDER_DETAIL: (id: number) => `/reminders/${id}`,
  REMINDERS_BY_PERSON: (personId: number) => `/persons/${personId}/reminders`,
};

export const buildQueryParams = (params: Record<string, any>) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      query.append(key, String(value));
    }
  });
  return query.toString() ? `?${query.toString()}` : '';
};
```

### 4.3 API Type Definitions

**api/types.ts**
```typescript
// DTOs from backend
export interface PersonRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  birthDate?: string;  // ISO date: "2000-01-15"
  gender?: 'MALE' | 'FEMALE' | 'OTHER';
  street?: string;
  city?: string;
  country?: string;    // ISO 3166-1 alpha-2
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
  createdAt: string;   // ISO datetime
  updatedAt: string;
}

export interface ReminderCreateRequest {
  title: string;
  description?: string;
  remindAt: string;    // ISO datetime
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

export interface PersonSummary {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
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
}
```

### 4.4 TanStack Query Hooks

**api/hooks.ts**
```typescript
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient from './client';
import { ENDPOINTS, buildQueryParams } from './endpoints';
import type { PersonResponse, ReminderResponse, PageResponse } from './types';

// Read Hooks
export const usePersons = (page = 0, size = 20, sort = 'createdAt,desc') => {
  return useQuery({
    queryKey: ['persons', page, size, sort],
    queryFn: async () => {
      const params = buildQueryParams({ page, size, sort });
      const response = await apiClient.get<PageResponse<PersonResponse>>(
        `${ENDPOINTS.PERSONS}${params}`
      );
      return response.data;
    },
    staleTime: 1000 * 60 * 5,  // 5 minutes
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

export const useReminders = (page = 0, size = 20, filters?: { status?: string; personId?: number }) => {
  return useQuery({
    queryKey: ['reminders', page, size, filters],
    queryFn: async () => {
      const params = buildQueryParams({ page, size, ...filters });
      const response = await apiClient.get<PageResponse<ReminderResponse>>(
        `${ENDPOINTS.REMINDERS}${params}`
      );
      return response.data;
    },
    staleTime: 1000 * 60 * 5,
  });
};

// Mutation Hooks
export const useCreatePerson = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data) => {
      const response = await apiClient.post<PersonResponse>(ENDPOINTS.PERSONS, data);
      return response.data;
    },
    onSuccess: (newPerson) => {
      queryClient.invalidateQueries({ queryKey: ['persons'] });
      // Optionally add to cache for immediate detail view
      queryClient.setQueryData(['person', newPerson.id], newPerson);
    },
  });
};

export const useUpdatePerson = (id: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data) => {
      const response = await apiClient.put<PersonResponse>(
        ENDPOINTS.PERSON_DETAIL(id),
        data
      );
      return response.data;
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(['person', id], updated);
      queryClient.invalidateQueries({ queryKey: ['persons'] });
    },
  });
};

export const useDeletePerson = (id: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await apiClient.delete(ENDPOINTS.PERSON_DETAIL(id));
    },
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ['person', id] });
      queryClient.invalidateQueries({ queryKey: ['persons'] });
    },
  });
};

// Similar hooks for Reminders: useCreateReminder, useUpdateReminder, useDeleteReminder
```

**Rationale:** TanStack Query handles:
- Caching (automatic invalidation on mutations)
- Background refetching
- Optimistic updates (optional)
- Loading/error states built-in

---

## 5. STATE MANAGEMENT STRATEGY

### 5.1 State Categories

**Server State** (managed by TanStack Query)
- Person list, person details
- Reminder list, reminder details
- Pagination, sorting

**Client State** (React hooks)
- Form input values (via React Hook Form)
- UI state: modal open/closed, sidebar collapse
- Notifications/toasts (custom context)

**Auth State** (AuthContext)
- Current JWT token
- Current user info (from token claims)
- Login/logout functions

### 5.2 AuthContext Implementation

**auth/AuthContext.tsx**
```tsx
import { createContext, useState, useCallback } from 'react';

interface AuthContextType {
  token: string | null;
  isAuthenticated: boolean;
  login: (token: string) => void;
  logout: () => void;
  getCurrentUser: () => { sub: string; tenant: string } | null;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('access_token');
  });

  const login = useCallback((newToken: string) => {
    setToken(newToken);
    localStorage.setItem('access_token', newToken);
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    localStorage.removeItem('access_token');
  }, []);

  const getCurrentUser = useCallback(() => {
    if (!token) return null;
    try {
      const payload = token.split('.')[1];
      const decoded = JSON.parse(atob(payload));
      return { sub: decoded.sub, tenant: decoded.tenant };
    } catch {
      return null;
    }
  }, [token]);

  return (
    <AuthContext.Provider value={{ token, isAuthenticated: !!token, login, logout, getCurrentUser }}>
      {children}
    </AuthContext.Provider>
  );
};
```

**Rationale:** Minimal auth state, token stored in localStorage (refreshed on app load).

---

## 6. AUTHENTICATION & SECURITY

### 6.1 Protected Routes

**auth/ProtectedRoute.tsx**
```tsx
import { Navigate } from 'react-router-dom';
import { useAuth } from './useAuth';

export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};
```

### 6.2 Login Flow

**LoginPage.tsx**
- Form: Email/password (basic auth for demo, or redirect to Keycloak)
- For production: OAuth2 redirect to Keycloak
- On success: Store JWT, redirect to `/persons`
- On error: Display error message (invalid credentials)

**Alternative: Keycloak OAuth2 Flow**
```tsx
// Redirect to Keycloak login
const KEYCLOAK_URL = process.env.REACT_APP_KEYCLOAK_URL;
const redirectUri = `${window.location.origin}/auth/callback`;
window.location.href = `${KEYCLOAK_URL}/auth?redirect_uri=${redirectUri}&response_type=token`;

// Handle callback at /auth/callback
// Extract token from URL hash, store in localStorage, redirect to app
```

### 6.3 Security Best Practices

1. **XSS Protection:**
   - No `dangerouslySetInnerHTML`
   - Sanitize backend responses (TanStack Query auto-escapes)
   - Content Security Policy headers (server-side)

2. **CSRF Protection:**
   - No need for CSRF tokens (using JWT Bearer authentication)
   - POST/PUT/DELETE use Bearer token, not cookies

3. **Token Storage:**
   - JWT in localStorage (acceptable for SPAs, no sensitive data)
   - Alternatively: httpOnly cookie (backend sets, frontend cannot access)
   - Never store in sessionStorage (cleared on tab close, worse UX)

4. **Token Expiration:**
   - Check token expiry before each request
   - Handle 401 responses: clear token, redirect to login
   - Implement refresh token flow (optional, for long sessions)

5. **Secure Headers (backend responsibility, but frontend benefits):**
   - `Content-Security-Policy`
   - `X-Content-Type-Options: nosniff`
   - `X-Frame-Options: DENY`
   - `Strict-Transport-Security`

6. **Input Validation:**
   - Validate on client (UX + quick feedback)
   - Always validate on server (security boundary)
   - Zod schemas enforce type safety at runtime

### 6.4 Error Handling for Security

**lib/api-errors.ts**
```typescript
import { ProblemDetail } from '@/api/types';

export const mapApiError = (error: any): { title: string; message: string; fields?: Record<string, string> } => {
  const problemDetail = error.response?.data as ProblemDetail | undefined;

  if (!problemDetail) {
    return { title: 'Network Error', message: 'Failed to connect to server' };
  }

  const { status, detail, errors } = problemDetail;

  switch (status) {
    case 400:
      return { title: 'Invalid Input', message: detail, fields: errors };
    case 401:
      return { title: 'Unauthorized', message: 'Please log in again' };
    case 404:
      return { title: 'Not Found', message: detail || 'Resource not found' };
    case 409:
      return { title: 'Conflict', message: detail };
    case 422:
      return { title: 'Invalid Operation', message: detail };
    case 500:
      return { title: 'Server Error', message: 'An unexpected error occurred' };
    default:
      return { title: 'Error', message: detail || 'An unexpected error occurred' };
  }
};
```

---

## 7. TYPE SAFETY & VALIDATION

### 7.1 Zod Schemas for Forms

**lib/validation.ts**
```typescript
import { z } from 'zod';

export const PersonFormSchema = z.object({
  firstName: z
    .string()
    .min(1, 'First name is required')
    .max(100, 'First name must be 100 characters or less')
    .regex(/^[\p{L}\p{N}\s\-.,()'']{1,100}$/u, 'Invalid first name format'),
  lastName: z
    .string()
    .min(1, 'Last name is required')
    .max(100, 'Last name must be 100 characters or less')
    .regex(/^[\p{L}\p{N}\s\-.,()'']{1,100}$/u, 'Invalid last name format'),
  email: z.string().email('Invalid email address').max(255),
  phone: z.string().max(30).optional().or(z.literal('')),
  birthDate: z.string().optional().or(z.literal('')),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional().or(z.literal('')),
  street: z.string().max(255).optional().or(z.literal('')),
  city: z.string().max(100).optional().or(z.literal('')),
  country: z.string().length(2).optional().or(z.literal('')),
  zipCode: z
    .string()
    .regex(/^\d{5,10}$/, 'Zip code must be 5-10 digits')
    .optional()
    .or(z.literal('')),
});

export const ReminderFormSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(255, 'Title must be 255 characters or less'),
  description: z.string().max(2000).optional().or(z.literal('')),
  remindAt: z.string().datetime('Invalid date/time format'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
  status: z.enum(['PENDING', 'COMPLETED', 'CANCELLED']).optional(),
  personId: z.number().int().positive('Person is required'),
});

export type PersonFormValues = z.infer<typeof PersonFormSchema>;
export type ReminderFormValues = z.infer<typeof ReminderFormSchema>;
```

**Usage in Forms:**
```tsx
const { control, handleSubmit, formState: { errors } } = useForm({
  resolver: zodResolver(PersonFormSchema),
  defaultValues: initialData,
});
```

---

## 8. UI/UX DESIGN PATTERNS

### 8.1 Design System

**Color Palette:**
- Primary: Blue (`#3B82F6`)
- Success: Green (`#10B981`)
- Warning: Amber (`#F59E0B`)
- Danger: Red (`#EF4444`)
- Neutral: Gray (`#6B7280`)
- Background: Light gray (`#F9FAFB`)
- Text: Dark gray (`#1F2937`)

**Typography:**
- Headings: Inter, sans-serif (600-700 weight)
- Body: Inter, sans-serif (400 weight)
- Code: Monospace (development)

**Spacing Scale:** 4px, 8px, 12px, 16px, 24px, 32px, 48px (4px base)

**Elevation (shadows):**
- Card: `shadow-sm` (subtle)
- Dropdown: `shadow-md` (medium)
- Modal: `shadow-xl` (prominent)

### 8.2 Component Patterns

**Button Variants:**
```tsx
<Button variant="primary" size="md" disabled={isLoading}>
  Create Contact
</Button>
<Button variant="secondary" size="sm">Edit</Button>
<Button variant="danger" size="sm">Delete</Button>
<Button variant="outline">Cancel</Button>
```

**Badge Patterns:**
```tsx
<Badge status="pending">PENDING</Badge>
<Badge status="completed">COMPLETED</Badge>
<Badge priority="high">HIGH</Badge>
<Badge priority="low">LOW</Badge>
```

**Loading States:**
- Skeleton loaders for list items (while fetching)
- Spinner overlay for full-page loads
- Disabled buttons during submission

**Empty States:**
- Icon + message + action button
- E.g., "No contacts yet — Create your first contact"

### 8.3 Responsive Design

**Breakpoints:**
- Mobile: < 640px (1 column, stacked)
- Tablet: 640px - 1024px (2 columns)
- Desktop: > 1024px (3 columns, full layout)

**Patterns:**
- Table → Card list (mobile)
- 2-column form → 1-column form (mobile)
- Sidebar → Hamburger menu (mobile)
- Fixed header with back button (mobile)

### 8.4 Accessibility (WCAG 2.1 AA)

1. **Keyboard Navigation:**
   - Tab through all interactive elements
   - Enter/Space to activate buttons
   - Escape to close modals
   - Arrow keys for dropdowns

2. **Screen Reader Support:**
   - Semantic HTML: `<button>`, `<nav>`, `<main>`, `<form>`
   - `aria-label` for icon-only buttons
   - `aria-live="polite"` for notifications
   - `role="status"` for loading/error messages

3. **Color & Contrast:**
   - WCAG AA: 4.5:1 contrast for text
   - Don't rely on color alone (use icons + text for status)

4. **Form Accessibility:**
   - Associated labels: `<label htmlFor="firstName">First Name</label>`
   - Error messages linked to inputs: `aria-describedby="firstName-error"`
   - Required indicators: `aria-required="true"`

5. **Focus Management:**
   - Visible focus outline on all buttons/inputs
   - Focus trap in modals
   - Return focus after modal closes

---

## 9. TESTING STRATEGY

### 9.1 Unit Tests

**Test Utilities & Validation:**
```typescript
import { describe, it, expect } from 'vitest';
import { PersonFormSchema } from '@/lib/validation';

describe('PersonFormSchema', () => {
  it('validates valid person data', () => {
    const data = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
    };
    expect(PersonFormSchema.parse(data)).toEqual(data);
  });

  it('rejects invalid email', () => {
    const data = { firstName: 'John', lastName: 'Doe', email: 'invalid' };
    expect(() => PersonFormSchema.parse(data)).toThrow();
  });

  it('rejects names with invalid characters', () => {
    const data = { firstName: 'John@#$', lastName: 'Doe', email: 'john@example.com' };
    expect(() => PersonFormSchema.parse(data)).toThrow();
  });
});
```

### 9.2 Component Tests

**PersonForm Component:**
```typescript
import { render, screen, userEvent } from '@testing-library/react';
import { PersonForm } from '@/components/forms/PersonForm';

describe('PersonForm', () => {
  it('renders form fields', () => {
    render(<PersonForm onSubmit={vi.fn()} />);
    expect(screen.getByLabelText(/first name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/last name/i)).toBeInTheDocument();
  });

  it('submits form with valid data', async () => {
    const onSubmit = vi.fn();
    render(<PersonForm onSubmit={onSubmit} />);
    
    await userEvent.type(screen.getByLabelText(/first name/i), 'John');
    await userEvent.type(screen.getByLabelText(/last name/i), 'Doe');
    await userEvent.type(screen.getByLabelText(/email/i), 'john@example.com');
    await userEvent.click(screen.getByRole('button', { name: /submit/i }));
    
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
    }));
  });

  it('displays validation errors', async () => {
    render(<PersonForm onSubmit={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: /submit/i }));
    expect(screen.getByText(/first name is required/i)).toBeInTheDocument();
  });
});
```

### 9.3 Integration Tests

**API Integration:**
```typescript
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PersonListPage } from '@/features/persons/PersonListPage';
import { rest } from 'msw';
import { setupServer } from 'msw/node';

const server = setupServer(
  rest.get('/api/persons', (req, res, ctx) => {
    return res(ctx.json({
      content: [{ id: 1, firstName: 'John', lastName: 'Doe', email: 'john@example.com' }],
      page: 0,
      size: 20,
      totalElements: 1,
      totalPages: 1,
    }));
  })
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('PersonListPage', () => {
  it('displays persons from API', async () => {
    const queryClient = new QueryClient();
    render(
      <QueryClientProvider client={queryClient}>
        <PersonListPage />
      </QueryClientProvider>
    );
    
    await waitFor(() => {
      expect(screen.getByText(/John Doe/)).toBeInTheDocument();
    });
  });

  it('handles API errors', async () => {
    server.use(
      rest.get('/api/persons', (req, res, ctx) => {
        return res(ctx.status(500), ctx.json({ status: 500, detail: 'Server error' }));
      })
    );
    
    const queryClient = new QueryClient();
    render(
      <QueryClientProvider client={queryClient}>
        <PersonListPage />
      </QueryClientProvider>
    );
    
    await waitFor(() => {
      expect(screen.getByText(/error occurred/i)).toBeInTheDocument();
    });
  });
});
```

### 9.4 E2E Tests (Optional)

**Playwright/Cypress:**
```typescript
describe('User Workflow: Create and manage contact', () => {
  it('creates a contact, then creates a reminder for it', async () => {
    const page = await browser.newPage();
    
    // Login
    await page.goto('http://localhost:3000/login');
    await page.fill('input[name="email"]', 'user@example.com');
    await page.fill('input[name="password"]', 'password');
    await page.click('button:has-text("Login")');
    
    // Navigate to contacts
    await page.goto('http://localhost:3000/persons');
    await page.click('button:has-text("New Contact")');
    
    // Fill contact form
    await page.fill('input[name="firstName"]', 'Jane');
    await page.fill('input[name="lastName"]', 'Smith');
    await page.fill('input[name="email"]', 'jane@example.com');
    await page.click('button:has-text("Create")');
    
    // Verify contact created
    expect(await page.textContent('h1')).toContain('Jane Smith');
    
    // Create reminder
    await page.click('button:has-text("New Reminder")');
    // ... fill reminder form
  });
});
```

---

## 10. BUILD & DEPLOYMENT

### 10.1 Vite Configuration

**vite.config.ts**
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '/api'),
      },
    },
  },
  build: {
    target: 'ES2020',
    outDir: 'dist',
    sourcemap: false,  // Disable in production
    minify: 'terser',
  },
});
```

### 10.2 Environment Configuration

**.env.local (development)**
```
VITE_API_BASE_URL=http://localhost:8080/api
VITE_KEYCLOAK_URL=http://localhost:8180
```

**.env.production**
```
VITE_API_BASE_URL=https://api.example.com/api
VITE_KEYCLOAK_URL=https://auth.example.com
```

### 10.3 Docker Deployment

**Dockerfile**
```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**docker-compose.yml**
```yaml
version: '3.8'
services:
  frontend:
    build: .
    ports:
      - "3000:80"
    environment:
      - VITE_API_BASE_URL=http://api:8080/api
    depends_on:
      - api
```

### 10.4 CI/CD Pipeline (GitHub Actions)

**.github/workflows/frontend.yml**
```yaml
name: Frontend CI/CD

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run lint
      - run: npm run test:coverage
      - uses: codecov/codecov-action@v3
        with:
          files: ./coverage/coverage-final.json

  build:
    runs-on: ubuntu-latest
    needs: test
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-artifact@v3
        with:
          name: dist
          path: dist/

  security-scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: npm-audit/action@v1
        with:
          audit-level: moderate
```

---

## 11. IMPLEMENTATION PHASES

### Phase 1: Foundation (Week 1)
- [ ] Project setup: Vite + React + TypeScript
- [ ] API client + type definitions
- [ ] Auth context + login page
- [ ] Main layout + navigation

### Phase 2: Core Features (Week 2-3)
- [ ] Person list page + API integration
- [ ] Person form (create/edit)
- [ ] Person detail page
- [ ] Reminder list page
- [ ] Reminder form (create/edit)
- [ ] Reminder detail page

### Phase 3: Polish & Testing (Week 4)
- [ ] Error handling + dialogs
- [ ] Loading states + empty states
- [ ] Accessibility fixes
- [ ] Unit + component tests
- [ ] Responsive design

### Phase 4: Production (Week 5)
- [ ] E2E tests
- [ ] Performance optimization (lazy loading, code splitting)
- [ ] Security review
- [ ] Docker setup + CI/CD
- [ ] Documentation

---

## 12. APPENDIX: KEY DECISIONS & RATIONALE

1. **TanStack Query over Redux:** Query is optimized for server state (caching, background refetch), Redux is overkill for this app
2. **React Hook Form over Formik:** Lighter, more flexible, better DX with Zod
3. **Tailwind CSS over styled-components:** Smaller bundle, utility-first is faster to build
4. **TypeScript everywhere:** Catch errors at compile-time, better IDE support
5. **Custom components over Material-UI:** Smaller bundle, full control over design
6. **Zod for runtime validation:** Works at runtime AND compile-time, catches issues before sending to API
7. **No JWT refresh token (initially):** Keep it simple; if needed, implement later
8. **localStorage for token:** Simpler than httpOnly cookies for CORS APIs; consider cookies in production

---

## 13. NEXT STEPS

1. **Stakeholder review:** Validate design decisions, UI mockups, feature list
2. **Design system:** Create Figma designs, component storybook (Storybook.js)
3. **Backend integration testing:** Verify all API contracts with actual backend
4. **Accessibility audit:** Run axe-core, WAVE, manual testing
5. **Performance baseline:** Lighthouse score targets (90+ on all metrics)
6. **Security review:** Penetration testing, code review for XSS/CSRF/auth issues

---

**Document Version:** 1.0  
**Last Reviewed:** 2026-06-04  
**Maintained By:** Development Team  
**Status:** Ready for Development
