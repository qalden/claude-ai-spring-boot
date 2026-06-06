# React Frontend Implementation Prompt

## Build Instructions for Claude AI & Development Teams

**Project:** Person API Frontend v1.0  
**Backend:** Spring Boot v1.0.13 (see `docs/FRONTEND_SPECIFICATION.md` for full spec)  
**Target Stack:** React 18+ with TypeScript, Tailwind CSS, React Hook Form, TanStack Query  
**Duration:** 4-5 weeks (phased delivery)  
**Status:** Ready to implement

---

## CORE OBJECTIVES

Build a **professional, intuitive, production-ready web frontend** for a multi-tenant person and reminder management system. The application must:

1. ✅ **Enable core workflows:** Create/read/update/delete persons and reminders with full CRUD operations
2. ✅ **Enforce security:** Owner-scoped access control, JWT authentication, no cross-user data leakage
3. ✅ **Provide great UX:** Responsive design, clear error messages, loading states, empty states
4. ✅ **Be maintainable:** Type-safe TypeScript, component-based architecture, comprehensive tests
5. ✅ **Production-ready:** Performance optimization, accessibility (WCAG 2.1 AA), CI/CD integration

---

## ARCHITECTURE OVERVIEW

### Backend API Contract (CRITICAL)
- **Base URL:** `http://localhost:8080/api` (dev) or `https://api.example.com/api` (prod)
- **Authentication:** JWT Bearer token (`Authorization: Bearer <token>`)
- **Multi-tenancy:** Automatic tenant scoping via `tenant` claim in JWT
- **Owner scoping:** User can only access their own resources (`owner_subject` from JWT `sub` claim)
- **Error format:** RFC-7807 `ProblemDetail` with field-level errors
- **Pagination:** Query params `page`, `size`, `sort` (max size: 100)

### Tech Stack Rationale
- **React + TypeScript:** Industry standard, type safety, IDE support
- **TanStack Query:** Server state management, automatic caching, background sync
- **React Hook Form + Zod:** Lightweight form handling with runtime validation
- **Tailwind CSS:** Utility-first, small bundle, fast prototyping
- **Vite:** Fast HMR, minimal configuration, modern build tooling
- **Vitest + React Testing Library:** Modern testing stack, fast execution

### Folder Structure
```
src/
├── api/                  # HTTP client, endpoints, TanStack Query hooks, types
├── auth/                 # JWT token management, ProtectedRoute, useAuth hook
├── components/           # Reusable UI components (forms, lists, cards, layout)
├── features/             # Feature-specific pages (PersonListPage, ReminderDetailPage, etc.)
├── hooks/                # Custom React hooks (usePagination, useErrorHandler, etc.)
├── lib/                  # Utilities (validation schemas, API error mapping, constants)
├── styles/               # Global CSS, Tailwind config
├── App.tsx               # Root component, routes
└── main.tsx              # Entry point

tests/                     # Unit + integration tests
```

---

## PHASE 1: FOUNDATION & SETUP (Days 1-3)

### Objectives
- Initialize Vite + React + TypeScript project
- Set up API client with JWT interceptors
- Create auth context + login page
- Build main layout (header, sidebar, routing)

### Deliverables

**1.1 Project Setup**
- [ ] Initialize: `npm create vite@latest person-api-frontend -- --template react-ts`
- [ ] Install dependencies:
  ```bash
  npm install react-router-dom @tanstack/react-query axios zod react-hook-form
  npm install -D tailwindcss postcss autoprefixer @tailwindcss/forms
  npm install -D typescript @types/react @types/react-dom vitest @vitest/ui
  npm install -D @testing-library/react @testing-library/user-event @testing-library/jest-dom
  npm install -D tailwind-merge clsx
  npm run tailwindcss init -p
  ```
- [ ] Configure Tailwind: Update `tailwind.config.js` with app colors/spacing
- [ ] Create `.env.local`:
  ```
  VITE_API_BASE_URL=http://localhost:8080/api
  VITE_KEYCLOAK_URL=http://localhost:8180
  ```
- [ ] Vite proxy config for `/api` to backend

**1.2 API Client Layer**
- [ ] Create `src/api/client.ts`:
  - Axios instance with base URL from `.env`
  - Request interceptor: Add `Authorization: Bearer <token>` header
  - Response interceptor: Handle 401 → clear token, redirect to `/login`
- [ ] Create `src/api/types.ts`:
  - TypeScript interfaces matching backend DTOs:
    - `PersonRequest`, `PersonResponse`
    - `ReminderCreateRequest`, `ReminderUpdateRequest`, `ReminderResponse`
    - `PageResponse<T>`, `ProblemDetail`
    - Enums: `Gender`, `ReminderStatus`, `ReminderPriority`
  - (See `FRONTEND_SPECIFICATION.md` Section 4.3 for full types)
- [ ] Create `src/api/endpoints.ts`:
  - Endpoint constants: `ENDPOINTS.PERSONS`, `ENDPOINTS.PERSON_DETAIL(id)`, etc.
  - Helper: `buildQueryParams()` to construct query strings
- [ ] Create `src/api/hooks.ts`:
  - TanStack Query hooks:
    - Read: `usePersons()`, `usePerson(id)`, `useReminders()`, `useReminder(id)`
    - Mutations: `useCreatePerson()`, `useUpdatePerson()`, `useDeletePerson()`, etc.
  - Implement cache invalidation on mutations
  - Stale time: 5 minutes for lists, immediate for mutations

**1.3 Authentication**
- [ ] Create `src/auth/AuthContext.tsx`:
  - Store JWT token in localStorage
  - Provide: `token`, `isAuthenticated`, `login()`, `logout()`, `getCurrentUser()`
  - Decode JWT to extract `sub` (user ID) and `tenant` claims
- [ ] Create `src/auth/useAuth.ts`: Hook to access auth context
- [ ] Create `src/auth/ProtectedRoute.tsx`:
  - Guard routes: If not authenticated, redirect to `/login`
  - Wrap routes: `<ProtectedRoute><PersonListPage /></ProtectedRoute>`
- [ ] Create `src/features/auth/LoginPage.tsx`:
  - Basic form: Email + Password fields
  - On submit: Call backend login endpoint, store JWT, redirect to `/persons`
  - Error display: Show backend error message if login fails
  - Alternative: OAuth2 redirect to Keycloak (production)

**1.4 Main Layout**
- [ ] Create `src/components/layout/MainLayout.tsx`:
  - Header: Logo, app title, user menu (initials + logout button)
  - Sidebar: Navigation links (Contacts, Reminders, Dashboard)
  - Main content area: `{children}`
  - Footer: Copyright, links
  - Mobile: Hamburger menu for sidebar (collapsed by default)
- [ ] Create `src/components/layout/PageHeader.tsx`:
  - Title + breadcrumbs
  - Optional action buttons (New, Filter, etc.)
- [ ] Create `src/App.tsx`:
  - Router setup with React Router v6
  - Routes:
    - `/login` → LoginPage (no layout)
    - `/persons` → PersonListPage (with MainLayout)
    - `/persons/new` → PersonCreatePage (with MainLayout)
    - `/persons/:id` → PersonDetailPage (with MainLayout)
    - `/reminders` → ReminderListPage (with MainLayout)
    - `/reminders/new` → ReminderCreatePage (with MainLayout)
    - `/reminders/:id` → ReminderDetailPage (with MainLayout)
    - `/dashboard` → DashboardPage (with MainLayout)
  - Wrap routes with ProtectedRoute (except /login)

**1.5 Global Styles**
- [ ] Create `src/styles/globals.css`:
  - Tailwind directives: `@tailwind base; @tailwind components; @tailwind utilities;`
  - Custom CSS variables for colors (primary, success, danger, etc.)
  - Global button, input, card styles
- [ ] Configure Tailwind for custom colors, spacing, typography

**Acceptance Criteria:**
- ✅ App starts on `localhost:3000`
- ✅ Unauthenticated users redirected to `/login`
- ✅ Login form submits credentials to backend, stores JWT
- ✅ Authenticated users see main layout with sidebar
- ✅ API client automatically adds JWT to all requests
- ✅ 401 responses clear token and redirect to login

---

## PHASE 2: PERSON MANAGEMENT (Days 4-8)

### Objectives
- Implement person CRUD operations
- Build list view with pagination, sorting, searching
- Create/edit forms with validation
- Detail page with contact information

### Deliverables

**2.1 Person List Page**
- [ ] Create `src/features/persons/PersonListPage.tsx`:
  - Fetch persons via `usePersons()` hook (with pagination)
  - Display as table:
    - Columns: Name, Email, Phone, Created Date, Actions (Edit, Delete)
    - Pagination controls: Previous/Next, current page, page size selector
    - Sorting: Dropdown to sort by (Name, Created Date, Updated Date, Phone)
    - Searching: Debounced text input to filter by name/email (client-side filtering)
  - Empty state: "No contacts yet — Create your first contact"
  - Loading state: Skeleton loaders for table rows
  - Error state: Show error message with retry button
  - Mobile: Show as card list instead of table
- [ ] Create `src/components/lists/PersonList.tsx`:
  - Reusable table component for person data
  - Row actions: Edit, Delete (inline buttons)
- [ ] Create `src/components/layout/Pagination.tsx`:
  - Reusable pagination component
  - Props: `currentPage`, `totalPages`, `onPageChange()`
  - Display: "Page X of Y" + Previous/Next buttons

**2.2 Person Form**
- [ ] Create `src/components/forms/PersonForm.tsx`:
  - Reusable form for create/edit
  - Fields (with validation):
    - First Name* (required, 1-100 chars, alphanumeric + spaces/hyphens/dots/apostrophes)
    - Last Name* (required, same validation)
    - Email* (required, valid email format)
    - Phone (optional, max 30 chars)
    - Birth Date (optional, date picker)
    - Gender (optional, dropdown: Male/Female/Other)
    - Address (collapsible group):
      - Street (optional, max 255 chars)
      - City (optional, max 100 chars)
      - Country (optional, ISO 3166-1 alpha-2 code dropdown)
      - Zip Code (optional, 5-10 digits)
  - Validation via Zod schema (see `src/lib/validation.ts`)
  - Field error messages below each input
  - Submit button disabled while loading
  - Success callback: redirect to person detail page
  - Error callback: display error dialog with field-level errors
- [ ] Create `src/lib/validation.ts`:
  - Zod schemas: `PersonFormSchema`, `ReminderFormSchema`
  - Regex patterns matching backend validation (see spec Section 7.1)
  - Export types: `PersonFormValues`, `ReminderFormValues`
- [ ] Create `src/components/forms/FormFieldError.tsx`:
  - Display validation error message below input
  - Red text, error icon
  - Aria-live region for accessibility

**2.3 Person Create Page**
- [ ] Create `src/features/persons/PersonCreatePage.tsx`:
  - Render `PersonForm` with no initial data
  - On submit: Call `useCreatePerson()` mutation
  - On success: Show success toast, redirect to `/persons/{id}` (new person)
  - On error: Display error dialog (parsed from RFC-7807 response)

**2.4 Person Detail Page**
- [ ] Create `src/features/persons/PersonDetailPage.tsx`:
  - Fetch person via `usePerson(id)` hook
  - Display:
    - Header: Name (large), Email with copy button, Phone with copy button
    - Info card: Birth date, gender, full address (if provided)
    - Reminders section: All reminders for this person (paginated list)
    - Metadata: Created date, last updated date
  - Actions:
    - Edit button (opens form in modal or navigates to edit page)
    - Delete button (shows confirmation dialog)
  - Reminders subsection:
    - List reminders linked to this person
    - Inline status change: "Mark as Done" (→ COMPLETED), "Cancel" (→ CANCELLED)
    - Delete reminder button (with confirmation)
- [ ] Create `src/components/cards/PersonCard.tsx`:
  - Display person summary in card format (for mobile, dashboard)
  - Show: Name, email, phone, edit/delete buttons

**2.5 Person Edit Page (Modal or Page)**
- [ ] Create `src/features/persons/PersonEditPage.tsx`:
  - Fetch existing person via `usePerson(id)`
  - Render `PersonForm` with initial data
  - On submit: Call `useUpdatePerson(id)` mutation
  - On success: Show success toast, redirect to detail page
  - On error: Display error dialog

**Acceptance Criteria:**
- ✅ List page displays paginated person list with search/sort
- ✅ Create form validates input, displays field errors
- ✅ Create form submits to backend, shows success toast
- ✅ Detail page displays person information
- ✅ Edit form updates person, shows success
- ✅ Delete shows confirmation dialog, removes person with optimistic update
- ✅ All API errors displayed with user-friendly messages

---

## PHASE 3: REMINDER MANAGEMENT (Days 9-13)

### Objectives
- Implement reminder CRUD operations
- Build list view with filtering and status tracking
- Create/edit forms with state machine validation
- Detail page with status tracking

### Deliverables

**3.1 Reminder List Page**
- [ ] Create `src/features/reminders/ReminderListPage.tsx`:
  - Fetch reminders via `useReminders()` hook (with pagination)
  - Display as table:
    - Columns: Title, Person, Status (badge), Priority (badge), Remind At, Actions
    - Status badges: PENDING (blue), COMPLETED (green), CANCELLED (gray)
    - Priority indicators: LOW (neutral), MEDIUM (warning), HIGH (danger)
  - Filters:
    - Status dropdown: All/PENDING/COMPLETED/CANCELLED (default: PENDING)
    - Person dropdown: Filter by person (searchable)
  - Sorting: Dropdown to sort by (Created, Remind At, Status)
  - Pagination: Same as PersonListPage
  - Empty state: "No reminders yet — Create your first reminder"
  - Mobile: Card view with badges and action buttons
- [ ] Create `src/components/common/Badge.tsx`:
  - Status badge: PENDING (blue), COMPLETED (green), CANCELLED (gray)
  - Priority badge: LOW (neutral), MEDIUM (warning), HIGH (danger)
- [ ] Create `src/components/lists/ReminderList.tsx`:
  - Reusable table component for reminder data

**3.2 Reminder Form**
- [ ] Create `src/components/forms/ReminderForm.tsx`:
  - Reusable form for create/edit
  - Fields (with validation):
    - Title* (required, 1-255 chars)
    - Description (optional, max 2000 chars, textarea)
    - Remind At* (required, datetime picker, must be future)
    - Priority (optional, dropdown: Low/Medium/High, default: Medium)
    - Person* (required, searchable dropdown of owned contacts)
    - Status (optional, on edit: radio buttons PENDING/COMPLETED/CANCELLED)
  - Validation:
    - Title required and non-empty
    - Remind At must be in future (client-side validation)
    - Person must exist and be owned by user
    - Status transitions validated per state machine (see spec)
  - Error display: Field-level errors below inputs
  - Loading state: Disabled submit button
- [ ] Create `src/lib/datetime.ts`:
  - Helper functions: `formatDateTime()`, `parseDateTime()`, `isFuture()`
  - Handle ISO-8601 format from backend

**3.3 Reminder Create Page**
- [ ] Create `src/features/reminders/ReminderCreatePage.tsx`:
  - Support two modes:
    - Mode 1: From `/reminders/new` → Form with person dropdown
    - Mode 2: From person detail page `/persons/:id` → Form with person pre-selected
  - Render `ReminderForm` with person pre-filled (if provided via route state or query param)
  - On submit: Call `useCreateReminder()` mutation
  - On success: Show success toast, redirect to reminder detail page
  - On error: Display error dialog (handle state machine violations with helpful message)

**3.4 Reminder Detail Page**
- [ ] Create `src/features/reminders/ReminderDetailPage.tsx`:
  - Fetch reminder via `useReminder(id)` hook
  - Display:
    - Header: Title (large), priority badge, status badge
    - Content:
      - Description (if provided)
      - Person (linked, clickable to go to person detail)
      - Remind At (human-readable format: "in 3 days at 2:00 PM")
      - Priority, Status
      - Metadata: Created date, last updated date
  - Status-specific actions:
    - If PENDING: "Mark as Done" button (→ COMPLETED), "Cancel" button
    - If COMPLETED: Show "Completed on [date]" (read-only)
    - If CANCELLED: Show "Cancelled on [date]" (read-only)
  - General actions:
    - Edit button (modal or page)
    - Delete button (confirmation dialog)
  - On status change: Show confirmation dialog, update reminder via mutation
- [ ] Create `src/components/cards/ReminderCard.tsx`:
  - Display reminder summary in card format (for list, dashboard)
  - Show: Title, person, status badge, priority badge, remind at, action buttons

**3.5 Reminder Edit Page**
- [ ] Create `src/features/reminders/ReminderEditPage.tsx`:
  - Fetch existing reminder via `useReminder(id)`
  - Render `ReminderForm` with initial data
  - On submit: Call `useUpdateReminder(id)` mutation
  - On error: Display error dialog with state machine violation messages
  - Example message: "Cannot reschedule a completed reminder" (from backend HTTP 422 response)

**Acceptance Criteria:**
- ✅ List page displays reminders with status/priority badges and filters
- ✅ Create form validates input, shows field errors
- ✅ Create form submits to backend, handles future-date validation
- ✅ Detail page displays reminder information and person link
- ✅ Status change buttons work, show confirmation dialog
- ✅ Edit form validates state machine rules, displays helpful error messages
- ✅ Delete shows confirmation dialog, removes reminder with optimistic update

---

## PHASE 4: POLISH, ERROR HANDLING & TESTING (Days 14-19)

### Objectives
- Implement comprehensive error handling with RFC-7807 parsing
- Build loading states and empty states
- Add dialogs for confirmations and errors
- Implement unit and component tests
- Polish responsive design for mobile/tablet

### Deliverables

**4.1 Error Handling**
- [ ] Create `src/lib/api-errors.ts`:
  - Function `mapApiError()`: Parse RFC-7807 `ProblemDetail` response
  - Return user-friendly error messages and field-level errors
  - Handle specific HTTP statuses:
    - 400: "Invalid Input" + field errors
    - 401: "Unauthorized - Please log in again"
    - 404: "Resource Not Found"
    - 409: "Conflict" (e.g., person has reminders)
    - 422: "Invalid Operation" (state machine violation)
    - 500: "Server Error"
- [ ] Create `src/hooks/useErrorHandler.ts`:
  - Hook to parse API errors and show toast/dialog
  - Usage: `const { displayError } = useErrorHandler(); catch (err) => displayError(err);`
- [ ] Create `src/components/modals/ErrorDialog.tsx`:
  - Display error title, message, field-level errors (if any)
  - Show error icon
  - "Retry" button (for network errors) or "Close" button
  - Example: Deleting person with reminders shows "Person has X reminders and cannot be deleted"

**4.2 Dialogs & Notifications**
- [ ] Create `src/components/modals/ConfirmDialog.tsx`:
  - Title, description, danger level (danger = red confirm button)
  - Cancel and Confirm buttons
  - Escape key closes dialog
  - Usage: Confirm before delete
- [ ] Create `src/components/modals/SuccessToast.tsx`:
  - Auto-dismiss after 4 seconds
  - Green background, checkmark icon
  - Message: "Contact created", "Reminder updated", etc.
  - Manual dismiss button (X)
- [ ] Create `src/hooks/useToast.ts`:
  - Hook to trigger success/error/info notifications
  - Manages toast queue (max 3 at a time)

**4.3 Loading & Empty States**
- [ ] Create `src/components/layout/LoadingSpinner.tsx`:
  - Spinner icon with "Loading..." text
  - Full-page overlay or inline (based on prop)
- [ ] Create `src/components/common/EmptyState.tsx`:
  - Icon, title, description, action button
  - E.g., "No contacts yet — Create your first contact"
  - Responsive: Adapt to mobile
- [ ] Create `src/components/common/SkeletonLoader.tsx`:
  - Skeleton placeholder for list items while loading
  - Match actual list item height
  - Animate as pulsing gray boxes

**4.4 Unit Tests**
- [ ] Test validation schemas (`src/lib/validation.ts`):
  ```bash
  npm run test lib/validation.test.ts
  ```
  - Valid data passes validation
  - Invalid data throws with proper message
  - Optional fields accept empty string or undefined
- [ ] Test API error mapping (`src/lib/api-errors.ts`):
  - RFC-7807 400 response parsed correctly
  - Field errors extracted
  - Friendly messages returned
- [ ] Test utilities (`src/lib/datetime.ts`):
  - Date formatting works
  - Future date validation works

**4.5 Component Tests**
- [ ] Test PersonForm:
  - Renders all fields
  - Submits valid data
  - Displays validation errors
  - Disables submit while loading
- [ ] Test ReminderForm:
  - Renders all fields
  - Validates person is selected
  - Disables submit while loading
- [ ] Test ConfirmDialog:
  - Closes on escape key
  - Calls onConfirm callback
  - Calls onCancel callback
- [ ] Test PersonListPage:
  - Displays list of persons (mocked API)
  - Handles loading state
  - Handles error state
  - Pagination works

**4.6 Integration Tests (MSW)**
- [ ] Setup Mock Service Worker (MSW) for API mocking
- [ ] Test PersonListPage end-to-end:
  - Fetch persons from mock API
  - Display in table
  - Navigate to detail page on click
  - Delete person with confirmation
- [ ] Test ReminderForm end-to-end:
  - Fetch person list for dropdown
  - Submit reminder creation
  - Verify API called correctly

**4.7 Responsive Design**
- [ ] Mobile (< 640px):
  - [ ] Sidebar becomes hamburger menu
  - [ ] Table becomes card list
  - [ ] Forms stack vertically
  - [ ] Buttons full-width or smaller
- [ ] Tablet (640px - 1024px):
  - [ ] 2-column layouts
  - [ ] Sidebar visible (narrow)
- [ ] Desktop (> 1024px):
  - [ ] 3-column layouts
  - [ ] Full sidebar

**4.8 Accessibility**
- [ ] Semantic HTML: `<button>`, `<nav>`, `<main>`, `<form>`
- [ ] Labels for all form inputs
- [ ] Error messages linked to inputs via `aria-describedby`
- [ ] Focus management: Tab order logical, focus visible
- [ ] Color contrast: WCAG AA compliant (4.5:1 for text)
- [ ] Screen reader testing: Test with NVDA or JAWS
- [ ] Keyboard navigation: Tab/Shift+Tab, Enter/Space, Escape

**Acceptance Criteria:**
- ✅ All errors display with user-friendly messages
- ✅ Field-level validation errors show below inputs
- ✅ Dialogs work: Confirm deletes, show error details
- ✅ Toasts auto-dismiss after 4 seconds
- ✅ Loading spinners and empty states visible
- ✅ Component tests pass (> 80% coverage)
- ✅ Mobile layout is readable and usable
- ✅ Accessibility: Keyboard navigation works, color contrast passes

---

## PHASE 5: PRODUCTION & DEPLOYMENT (Days 20-25)

### Objectives
- Performance optimization (code splitting, lazy loading)
- E2E testing (Playwright or Cypress)
- Docker containerization
- CI/CD pipeline setup
- Security review

### Deliverables

**5.1 Performance Optimization**
- [ ] Code splitting:
  - [ ] Lazy load pages: `const PersonListPage = lazy(() => import('./features/persons/PersonListPage'))`
  - [ ] Wrap with `<Suspense fallback={<LoadingSpinner />}>`
- [ ] Bundle analysis:
  - [ ] Install and run: `npm install -D @vite/plugin-visualizer`
  - [ ] Identify large dependencies (replace if possible)
  - [ ] Target: < 200KB gzipped main bundle
- [ ] Image optimization:
  - [ ] Use next-gen formats (WebP)
  - [ ] Lazy load images with `loading="lazy"`
- [ ] Performance targets:
  - [ ] Lighthouse score: 90+ (Performance, Accessibility, SEO)
  - [ ] Largest Contentful Paint (LCP): < 2.5s
  - [ ] Cumulative Layout Shift (CLS): < 0.1

**5.2 E2E Testing (Playwright)**
- [ ] Install: `npm install -D @playwright/test`
- [ ] Create `tests/e2e/user-workflow.spec.ts`:
  ```typescript
  test('User creates a contact and reminder', async ({ page }) => {
    await page.goto('http://localhost:3000');
    await page.fill('input[name="email"]', 'user@example.com');
    await page.fill('input[name="password"]', 'password');
    await page.click('button:has-text("Login")');
    await expect(page).toHaveURL('/persons');
    
    await page.click('button:has-text("New Contact")');
    await page.fill('input[name="firstName"]', 'Jane');
    // ... fill form, submit
    
    await expect(page).toHaveURL('/persons/*');
    await expect(page).toContainText('Jane Smith');
  });
  ```
- [ ] Run: `npm run test:e2e`

**5.3 Docker Setup**
- [ ] Create `Dockerfile`:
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
- [ ] Create `nginx.conf`:
  ```nginx
  server {
    listen 80;
    location / {
      root /usr/share/nginx/html;
      try_files $uri $uri/ /index.html;
    }
    location /api {
      proxy_pass http://api:8080/api;
    }
  }
  ```
- [ ] Build & test: `docker build -t person-api-frontend . && docker run -p 3000:80 person-api-frontend`

**5.4 CI/CD Pipeline (GitHub Actions)**
- [ ] Create `.github/workflows/frontend.yml`:
  ```yaml
  name: Frontend Tests & Build
  on: [push, pull_request]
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
    
    build:
      needs: test
      runs-on: ubuntu-latest
      steps:
        - uses: actions/checkout@v3
        - uses: actions/setup-node@v3
        - run: npm ci && npm run build
        - uses: actions/upload-artifact@v3
          with:
            name: dist
            path: dist/
  ```

**5.5 Security Review**
- [ ] Dependency audit: `npm audit` (fix vulnerabilities)
- [ ] Code review: Check for XSS, CSRF, auth issues
- [ ] No secrets in code: No hardcoded tokens, API keys, passwords
- [ ] HTTPS only in production (CSP headers)
- [ ] Verify JWT stored securely (localStorage acceptable for SPA)
- [ ] CORS: Backend should allow frontend origin only

**5.6 Documentation**
- [ ] README.md with setup and build instructions
- [ ] CONTRIBUTING.md with coding standards
- [ ] API client documentation (how to add new endpoints)
- [ ] Component storybook (optional, use Storybook.js)

**Acceptance Criteria:**
- ✅ Lighthouse score: 90+ on all metrics
- ✅ Bundle size: < 200KB gzipped
- ✅ E2E tests pass (user workflows)
- ✅ Docker image builds and runs
- ✅ CI/CD pipeline passes on all commits
- ✅ Zero security vulnerabilities (npm audit)
- ✅ Documentation complete

---

## EXECUTION GUIDELINES

### Development Workflow

1. **Use TypeScript Strictly:**
   - No `any` types
   - Enable strict mode in `tsconfig.json`: `"strict": true`
   - Use discriminated unions for type safety

2. **Component Design:**
   - Small, focused components (< 200 lines)
   - Props over context (for reusability)
   - Custom hooks for logic (useQuery, useMutation)
   - No prop drilling: Use composition instead

3. **Form Handling:**
   - React Hook Form for controlled inputs
   - Zod for runtime validation
   - Show errors inline, below fields
   - Disable submit while loading

4. **Testing:**
   - Aim for > 80% coverage
   - Test behavior, not implementation
   - Mock API calls with MSW
   - Use `userEvent` instead of `fireEvent`

5. **Performance:**
   - Lazy load pages with `React.lazy()`
   - Memoize expensive computations: `useMemo`
   - Avoid unnecessary re-renders: `useCallback`
   - TanStack Query handles caching (don't duplicate)

6. **Accessibility:**
   - Use semantic HTML elements
   - Label all form inputs
   - Link error messages to inputs
   - Test with keyboard only (Tab, Enter, Escape)
   - Run axe-core in tests

7. **Error Handling:**
   - Parse RFC-7807 responses
   - Display field-level errors
   - Show helpful messages for state machine violations
   - Log errors for debugging

### Code Quality Standards

```typescript
// ✅ GOOD: Type-safe, reusable, testable
type ButtonProps = {
  variant: 'primary' | 'secondary' | 'danger';
  size: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
};

const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  disabled = false,
  onClick,
  children,
}) => {
  return (
    <button
      className={cn('button', `button-${variant}`, `button-${size}`)}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
};

// ✅ GOOD: Use TanStack Query for server state
const { data, isLoading, error } = usePersons(page, size);

if (isLoading) return <LoadingSpinner />;
if (error) return <ErrorDialog error={error} />;

return <PersonTable data={data} />;

// ❌ BAD: Manual state management, no error handling
const [data, setData] = useState(null);
useEffect(() => {
  fetch('/api/persons')
    .then(res => res.json())
    .then(data => setData(data));
}, []);
return <PersonTable data={data} />;
```

### Commit Messages

Follow conventional commits:
- `feat: add person list page with pagination`
- `fix: handle 401 errors and redirect to login`
- `test: add PersonForm validation tests`
- `chore: update dependencies`

### Review Checklist

Before submitting a PR, verify:
- [ ] TypeScript compiles without errors
- [ ] No `any` types
- [ ] All tests pass (`npm run test`)
- [ ] Linting passes (`npm run lint`)
- [ ] Components are reusable and focused
- [ ] Forms validate and handle errors
- [ ] API calls use TanStack Query hooks
- [ ] Loading/error/empty states implemented
- [ ] Mobile responsive (tested in DevTools)
- [ ] Accessibility: Keyboard navigation works
- [ ] No hardcoded secrets or tokens

---

## SUCCESS METRICS

**Functionality:**
- ✅ All CRUD operations work (create, read, update, delete)
- ✅ Pagination, sorting, filtering work
- ✅ State machine transitions validated
- ✅ Error messages clear and actionable

**Code Quality:**
- ✅ > 80% test coverage
- ✅ TypeScript strict mode enabled
- ✅ No `any` types
- ✅ Components < 200 lines (average)

**Performance:**
- ✅ Lighthouse score 90+
- ✅ Bundle size < 200KB gzipped
- ✅ LCP < 2.5s on 3G connection
- ✅ No layout shifts (CLS < 0.1)

**User Experience:**
- ✅ Responsive on mobile/tablet/desktop
- ✅ Accessible (WCAG 2.1 AA)
- ✅ Clear error messages
- ✅ Loading states visible
- ✅ Confirmation dialogs before destructive actions

**Production Readiness:**
- ✅ Docker image builds and deploys
- ✅ CI/CD pipeline passes
- ✅ E2E tests pass
- ✅ Security audit clean (npm audit)
- ✅ Documentation complete

---

## APPENDIX: QUICK REFERENCE

### API Contracts (from backend)

**GET /persons?page=0&size=20&sort=createdAt,desc**
```json
{
  "content": [{"id": 1, "firstName": "John", "lastName": "Doe", "email": "john@example.com", ...}],
  "page": 0,
  "size": 20,
  "totalElements": 100,
  "totalPages": 5
}
```

**POST /persons**
```json
Request: {"firstName": "Jane", "lastName": "Smith", "email": "jane@example.com", ...}
Response: {"id": 2, "firstName": "Jane", ...}
Error (400): {"status": 400, "detail": "...", "errors": {"email": "Invalid email"}}
```

**DELETE /persons/:id**
```
Response: 204 No Content
Error (409): {"status": 409, "detail": "Person has 3 reminders and cannot be deleted"}
```

**State Machine (Reminders)**
```
PENDING → COMPLETED (via status change)
PENDING → CANCELLED (via status change)
COMPLETED → (no transitions allowed)
CANCELLED → (no transitions allowed)
```

### Environment Variables

```
.env.local (development):
VITE_API_BASE_URL=http://localhost:8080/api
VITE_KEYCLOAK_URL=http://localhost:8180

.env.production:
VITE_API_BASE_URL=https://api.example.com/api
VITE_KEYCLOAK_URL=https://auth.example.com
```

### Useful Commands

```bash
npm run dev              # Start dev server on localhost:3000
npm run build            # Build for production
npm run preview          # Preview production build locally
npm run test             # Run tests with Vitest
npm run test:coverage    # Run tests with coverage
npm run lint             # Run ESLint + TypeScript checks
npm run test:e2e         # Run Playwright E2E tests
npm run analyze          # Analyze bundle size
```

---

## FINAL NOTES

This specification provides all the information needed to build a professional, production-ready React frontend. Follow the phases sequentially, test thoroughly at each step, and refer back to `FRONTEND_SPECIFICATION.md` for detailed information.

**Key Principles to Remember:**
1. **Type Safety First:** Catch errors at compile-time with TypeScript
2. **Server State Management:** Use TanStack Query (don't reinvent the wheel)
3. **User-Centered:** Clear error messages, loading states, empty states
4. **Accessible by Default:** Semantic HTML, keyboard navigation, color contrast
5. **Tested:** Unit + component + E2E tests for confidence
6. **Performant:** Lazy loading, code splitting, small bundle
7. **Secure:** No secrets in code, HTTPS only, CSRF protection via Bearer tokens

---

**Document Version:** 1.0  
**Status:** Ready for Implementation  
**Last Updated:** 2026-06-04  
**Maintained By:** Development Team
