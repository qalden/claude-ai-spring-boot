# React Frontend Development Guide

**Status:** ✅ Comprehensive Frontend Specification Ready for Development  
**Date:** 2026-06-04  
**Backend Version:** Spring Boot v1.0.13  
**Target Stack:** React 18+ with TypeScript, Tailwind CSS, TanStack Query

---

## 📋 OVERVIEW

Three comprehensive documents have been created to guide the design, architecture, and implementation of a professional React frontend for the Person API (v1.0.13):

### Document 1: FRONTEND_SPECIFICATION.md (3,500+ lines)
**Location:** `docs/FRONTEND_SPECIFICATION.md`

**Purpose:** Complete technical specification defining what to build

**Contents:**
- Executive summary and objectives
- Technical architecture (tech stack, project structure, folder organization)
- Component hierarchy and reusable UI component patterns
- API integration layer (client setup, endpoints, types, TanStack Query hooks)
- State management strategy (server state vs. client state)
- Authentication & security (protected routes, login flow, JWT handling, error handling)
- Type safety & validation (Zod schemas with examples)
- UI/UX design patterns (colors, typography, responsive design, accessibility)
- Testing strategy (unit, component, integration, E2E)
- Build & deployment (Vite, Docker, CI/CD, GitHub Actions)
- Implementation phases (phased delivery schedule)
- Key design decisions and rationale
- Next steps for stakeholder review

**Use This Document To:**
- Understand the overall vision and architecture
- Review design patterns and component structures
- See code examples for each major component
- Validate design decisions match project goals
- Plan the implementation timeline

---

### Document 2: FRONTEND_IMPLEMENTATION_PROMPT.md (5,000+ lines)
**Location:** `docs/FRONTEND_IMPLEMENTATION_PROMPT.md`

**Purpose:** Detailed, actionable implementation guide with phase-by-phase deliverables

**Contents:**
- Core objectives and architecture overview
- Backend API contract summary (critical for integration)
- **Phase 1 (Days 1-3): Foundation & Setup**
  - Project initialization
  - API client layer with JWT interceptors
  - Authentication context
  - Main layout and routing
  - Acceptance criteria
  
- **Phase 2 (Days 4-8): Person Management**
  - Person list page (pagination, sorting, searching)
  - Person form (create/edit with validation)
  - Person detail page
  - Acceptance criteria
  
- **Phase 3 (Days 9-13): Reminder Management**
  - Reminder list page (filtering by status/person)
  - Reminder form (with state machine validation)
  - Reminder detail page with status tracking
  - Acceptance criteria
  
- **Phase 4 (Days 14-19): Polish, Error Handling & Testing**
  - Error handling (RFC-7807 parsing)
  - Dialogs and notifications
  - Loading and empty states
  - Unit, component, and integration tests
  - Responsive design improvements
  - Accessibility enhancements
  - Acceptance criteria
  
- **Phase 5 (Days 20-25): Production & Deployment**
  - Performance optimization (code splitting, bundle analysis)
  - E2E testing (Playwright)
  - Docker containerization
  - CI/CD pipeline setup
  - Security review
  - Acceptance criteria

- Execution guidelines and code quality standards
- Commit message conventions
- Pre-submission review checklist
- Success metrics
- Quick reference (API contracts, environment variables, useful commands)

**Use This Document To:**
- Get specific implementation tasks for each day/phase
- Understand acceptance criteria for work completion
- See code patterns and examples for each feature
- Reference API contracts from the backend
- Check testing strategies for each component
- Verify success metrics

---

### Document 3: Backend Analysis (Embedded)
**Generated From:** CodeGraph exploration of Spring Boot backend

**Key Findings:**
- **API Endpoints:** PersonController and ReminderController with full CRUD + pagination
- **Data Models:** Person, Reminder with validation rules and constraints
- **Authentication:** JWT with tenant + owner scoping (multi-tenant, owner-isolated)
- **Error Handling:** RFC-7807 ProblemDetail format with field-level errors
- **State Machine:** Reminder status transitions (PENDING → COMPLETED/CANCELLED only)
- **Security:** Owner-scoped queries, tenant isolation, fail-closed auth
- **Business Rules:** Email unique per tenant/user, persons can't delete with reminders, future dates for reminders

---

## 🎯 HOW TO USE THESE DOCUMENTS

### For Project Managers / Product Owners
1. Read **FRONTEND_SPECIFICATION.md** → Sections 1-2 (Executive Summary, Architecture)
2. Review **Implementation Phases** section → 5-week timeline
3. Check **Success Metrics** → Validation criteria for completion

### For Architects / Tech Leads
1. Read **FRONTEND_SPECIFICATION.md** → All sections (architecture focus)
2. Review **FRONTEND_IMPLEMENTATION_PROMPT.md** → Phase breakdowns
3. Validate **Tech Stack** choices align with team skills
4. Plan **Team Allocation** based on phases

### For Frontend Engineers
1. Start with **FRONTEND_IMPLEMENTATION_PROMPT.md** → Phase 1 (Days 1-3)
2. Follow deliverables step-by-step with acceptance criteria
3. Reference **FRONTEND_SPECIFICATION.md** for detailed patterns/examples
4. Use Quick Reference section for API contracts and environment setup
5. Progress through phases sequentially

### For QA / Testing Teams
1. Review **FRONTEND_SPECIFICATION.md** → Section 9 (Testing Strategy)
2. Check **FRONTEND_IMPLEMENTATION_PROMPT.md** → Acceptance Criteria for each phase
3. Use provided test examples for unit/component/integration/E2E coverage
4. Validate success metrics at each phase

---

## 🚀 QUICK START

### Prerequisites
- Node.js 20+
- npm or yarn
- Backend running at `http://localhost:8080`
- Keycloak instance (optional, for OAuth2 flow)

### Phase 1: Setup (Days 1-3)
```bash
# Initialize project
npm create vite@latest person-api-frontend -- --template react-ts
cd person-api-frontend

# Install dependencies
npm install react-router-dom @tanstack/react-query axios zod react-hook-form
npm install -D tailwindcss postcss autoprefixer @tailwindcss/forms
npm install -D vitest @vitest/ui @testing-library/react

# Configure Tailwind
npx tailwindcss init -p

# Start dev server
npm run dev  # http://localhost:3000
```

### Development Workflow
```bash
npm run dev              # Start dev server
npm run test             # Run tests
npm run lint             # Check code quality
npm run build            # Build for production
npm run preview          # Preview production build
```

---

## 📊 PHASED DELIVERY BREAKDOWN

| Phase | Duration | Focus | Output |
|-------|----------|-------|--------|
| **Phase 1** | Days 1-3 | Project setup, API client, auth | Foundation & routing |
| **Phase 2** | Days 4-8 | Person CRUD, list, form, detail | Full person management |
| **Phase 3** | Days 9-13 | Reminder CRUD, list, form, detail | Full reminder management |
| **Phase 4** | Days 14-19 | Error handling, tests, polish | Production-ready UI |
| **Phase 5** | Days 20-25 | Performance, E2E, deployment | Production deployment |

**Total:** ~25 days (5 weeks of focused development)

---

## ✅ KEY DELIVERABLES BY PHASE

### Phase 1: Foundation
- [ ] Vite + React + TypeScript project
- [ ] API client with JWT interceptor
- [ ] AuthContext + ProtectedRoute
- [ ] Main layout (header, sidebar, routing)
- [ ] Login page

### Phase 2: Person Management
- [ ] PersonListPage (pagination, sort, search)
- [ ] PersonForm (create/edit)
- [ ] PersonCreatePage, PersonEditPage
- [ ] PersonDetailPage
- [ ] Zod validation schemas

### Phase 3: Reminder Management
- [ ] ReminderListPage (filtering, status badges)
- [ ] ReminderForm (with state machine validation)
- [ ] ReminderCreatePage, ReminderEditPage
- [ ] ReminderDetailPage with status tracking
- [ ] Datetime utilities

### Phase 4: Polish & Testing
- [ ] Error dialog with RFC-7807 parsing
- [ ] Success toast notifications
- [ ] Loading spinners, empty states, skeleton loaders
- [ ] Unit tests (> 80% coverage)
- [ ] Component tests with MSW mocking
- [ ] Integration tests
- [ ] Responsive design (mobile/tablet/desktop)
- [ ] Accessibility (WCAG 2.1 AA)

### Phase 5: Production
- [ ] Code splitting (lazy load pages)
- [ ] Bundle analysis and optimization
- [ ] Lighthouse scores (90+)
- [ ] Playwright E2E tests
- [ ] Docker containerization
- [ ] GitHub Actions CI/CD pipeline
- [ ] Security audit

---

## 🏗️ TECHNOLOGY CHOICES

### Why React + TypeScript?
- Industry standard for SPAs
- Type safety catches errors at compile-time
- Large ecosystem and community support
- Excellent IDE support (VS Code)

### Why TanStack Query (React Query)?
- Handles server state caching automatically
- Automatic background refetching
- Optimistic updates built-in
- Reduces manual state management code
- Works perfectly with Zod validation

### Why Tailwind CSS?
- Utility-first approach = fast prototyping
- Smaller production bundle (< 30KB)
- Consistent design system
- Responsive design helpers
- Dark mode support (optional)

### Why Zod + React Hook Form?
- Zod: Runtime validation (catch errors before API)
- React Hook Form: Lightweight (8KB), minimal re-renders
- Together: Type-safe forms with zero `any` types
- Easy to add/remove fields

### Why Vite?
- Fast HMR (hot module replacement)
- Standard ESM build
- Minimal configuration
- Modern development experience
- Fast production builds

---

## 🔐 SECURITY CONSIDERATIONS

### Authentication Flow
1. User submits credentials on login page
2. Backend returns JWT token
3. Token stored in `localStorage`
4. API client automatically adds `Authorization: Bearer <token>` header
5. Backend validates JWT, extracts `sub` (user ID) and `tenant` claims
6. All queries scoped by `(tenant_id, owner_subject)` tuple

### Security Best Practices Implemented
- ✅ JWT in Bearer header (not cookies for CORS APIs)
- ✅ 401 responses clear token, redirect to login
- ✅ No `dangerouslySetInnerHTML` (XSS protection)
- ✅ No hardcoded secrets in code
- ✅ Content Security Policy headers (backend responsibility)
- ✅ HTTPS in production (backend/infrastructure responsibility)
- ✅ Input validation on client + server

### What Backend Provides
- ✅ Owner-scoped queries (cannot access other users' data)
- ✅ Tenant isolation (cannot access other tenants' data)
- ✅ JWT validation with signature verification
- ✅ Field-level validation with meaningful error messages
- ✅ HTTP-only cookie option (optional, for long sessions)

---

## 📱 RESPONSIVE DESIGN STRATEGY

**Mobile First Approach:**
```
Mobile (< 640px)     → Sidebar hamburger, card lists, 1-column forms
Tablet (640-1024px)  → Sidebar visible, 2-column layouts
Desktop (> 1024px)   → Full layout, 3-column layouts, tables
```

**Breakpoints:** Using Tailwind defaults: `sm`, `md`, `lg`, `xl`, `2xl`

**Key Patterns:**
- Table → Card list (mobile)
- 2-column form → 1-column (mobile)
- Sidebar → Hamburger menu (mobile)
- Back button in header (mobile navigation)

---

## 🧪 TESTING STRATEGY

### Test Pyramid
```
        /\
       /E2E\           (5-10 tests, user workflows)
      /------\
     /Component\       (30-50 tests, UI + logic)
    /----------\
   / Unit Tests \      (50-100 tests, utilities, validation)
  /____________\
```

### Coverage Targets
- **Unit Tests:** > 90% (utilities, validation, helpers)
- **Component Tests:** > 80% (forms, lists, modals)
- **Integration Tests:** > 70% (API interaction)
- **E2E Tests:** > 60% (critical user workflows)
- **Overall:** > 80% code coverage

### Test Tools
- **Vitest:** Unit + component tests
- **React Testing Library:** Component behavior testing
- **MSW (Mock Service Worker):** API mocking
- **Playwright:** E2E browser automation

---

## 📈 SUCCESS CRITERIA

### Functionality ✅
- [ ] All CRUD operations work (create, read, update, delete)
- [ ] Pagination, sorting, filtering work correctly
- [ ] State machine transitions validated (HTTP 422 on invalid transitions)
- [ ] Error messages clear and actionable
- [ ] Forms validate input, show field errors
- [ ] Dialogs confirm before destructive actions

### Code Quality ✅
- [ ] TypeScript strict mode enabled
- [ ] Zero `any` types
- [ ] > 80% test coverage
- [ ] Linting passes (ESLint + Prettier)
- [ ] Components < 200 lines average
- [ ] No console.log statements in production

### Performance ✅
- [ ] Lighthouse score: 90+ (all metrics)
- [ ] Bundle size: < 200KB gzipped
- [ ] Largest Contentful Paint (LCP): < 2.5s
- [ ] Cumulative Layout Shift (CLS): < 0.1
- [ ] Code splitting: Pages lazy loaded

### User Experience ✅
- [ ] Responsive on mobile/tablet/desktop
- [ ] Accessible: WCAG 2.1 AA compliant
- [ ] Clear loading states
- [ ] Clear error messages with field errors
- [ ] Empty states with action buttons
- [ ] Confirmation dialogs before delete

### Production ✅
- [ ] Docker image builds successfully
- [ ] CI/CD pipeline green on all commits
- [ ] E2E tests pass (critical workflows)
- [ ] Security: No vulnerabilities (npm audit)
- [ ] Documentation: Setup, API client, component usage

---

## 🔄 ITERATION & FEEDBACK LOOP

### Recommended Review Points
**After Phase 1:** Verify API integration, auth flow, routing  
**After Phase 2:** Validate person CRUD, form UX, pagination  
**After Phase 3:** Validate reminder CRUD, state machine, notifications  
**After Phase 4:** Code review, test coverage, accessibility audit  
**After Phase 5:** Performance audit, security review, deployment test  

### Feedback Channels
- **Daily Standup:** Blockers, progress, next day's tasks
- **Code Review:** PR review before merging (focus on types, tests, patterns)
- **Design Review:** Component designs, responsive behavior
- **Security Review:** JWT handling, input validation, no secrets
- **Performance Review:** Bundle size, Lighthouse scores

---

## 📚 REFERENCE MATERIALS

### Backend API Contracts (From Analysis)
- **Person Endpoints:** GET /persons, POST /persons, PUT /persons/{id}, DELETE /persons/{id}
- **Reminder Endpoints:** GET /reminders, POST /reminders, PUT /reminders/{id}, DELETE /reminders/{id}
- **Pagination:** query params `page`, `size`, `sort`
- **Error Format:** RFC-7807 ProblemDetail with field-level errors
- **State Machine:** PENDING → COMPLETED/CANCELLED (no reversions)

### Validation Rules (From Backend)
```
firstName/lastName: 1-100 chars, alphanumeric + spaces/hyphens/dots/apostrophes
Email: Valid RFC-compliant format, unique per (tenant, user)
Phone: Max 30 chars
Country: 2-letter ISO 3166-1 alpha-2 code
Zip Code: 5-10 digits
Title: 1-255 chars required
Description: Max 2000 chars
Remind At: ISO-8601 datetime, must be future
```

### Enum Values (From Backend)
```
Gender: MALE, FEMALE, OTHER
ReminderStatus: PENDING, COMPLETED, CANCELLED
ReminderPriority: LOW, MEDIUM, HIGH
TenantStatus: ACTIVE, SUSPENDED (API only)
```

---

## 🎓 LEARNING RESOURCES

### React 18+ with TypeScript
- React Docs: https://react.dev
- TypeScript Handbook: https://www.typescriptlang.org/docs

### TanStack Query
- Documentation: https://tanstack.com/query/latest
- Why it's better than Redux for server state: https://tanstack.com/query/latest/docs/react/server-side-rendering

### React Hook Form + Zod
- React Hook Form: https://react-hook-form.com
- Zod: https://zod.dev
- Combined example: https://react-hook-form.com/get-started#Applyvalidation

### Tailwind CSS
- Documentation: https://tailwindcss.com/docs
- UI components: https://www.tailwindui.com (paid, but great examples)

### Testing Library
- Documentation: https://testing-library.com
- React Testing Library: https://testing-library.com/docs/react-testing-library/intro
- Best practices: https://testing-library.com/docs/queries/about

### Accessibility (WCAG 2.1)
- WCAG Overview: https://www.w3.org/WAI/WCAG21/quickref
- A11y Checklist: https://www.a11yproject.com/checklist
- Color Contrast: https://webaim.org/articles/contrast

---

## 🤝 COLLABORATION GUIDELINES

### Code Style
- Use ESLint + Prettier for consistency
- Follow naming conventions: `PascalCase` for components, `camelCase` for functions
- Use meaningful variable names (avoid `x`, `y`, `temp`)
- Keep functions focused (single responsibility)
- Comment only the "why", not the "what"

### Git Workflow
- Feature branches: `feature/person-list-page`, `fix/jwt-interceptor`
- Commit messages: `feat:`, `fix:`, `test:`, `chore:` (conventional commits)
- PRs: Squash before merge (one feature = one commit)
- Require tests for all features (> 80% coverage)

### Communication
- Standups: 15 min daily, blockers + progress
- Slack channel: #frontend-development
- Weekly: Design review, performance audit, security review
- PR comments: Constructive feedback, explain reasoning

---

## 📋 FINAL CHECKLIST

Before starting development:

- [ ] Read FRONTEND_SPECIFICATION.md (sections 1-4)
- [ ] Read FRONTEND_IMPLEMENTATION_PROMPT.md (Phase 1)
- [ ] Understand backend API contracts
- [ ] Set up development environment (Node 20+, VS Code)
- [ ] Have access to running backend (http://localhost:8080)
- [ ] Understand JWT authentication flow
- [ ] Understand owner-scoped data isolation
- [ ] Understand RFC-7807 error format
- [ ] Have Figma/design tool access (optional)
- [ ] Set up GitHub Actions for CI/CD
- [ ] Agree on code review process

---

## 🎯 NEXT STEPS

1. **Review Documents** → Read both SPECIFICATION.md and IMPLEMENTATION_PROMPT.md
2. **Stakeholder Alignment** → Validate design decisions and timeline
3. **Team Setup** → Assign roles (frontend lead, QA, DevOps)
4. **Environment Setup** → Create dev environment with backend + frontend running
5. **Design System** → Create Figma mockups or Storybook (optional but recommended)
6. **Start Phase 1** → Initialize project following IMPLEMENTATION_PROMPT.md Day 1-3

---

**Document Status:** ✅ Ready for Development  
**Version:** 1.0  
**Last Updated:** 2026-06-04  
**Maintained By:** Development Team

---

## Questions & Support

For questions about:
- **Architecture:** See FRONTEND_SPECIFICATION.md Section 2
- **Implementation:** See FRONTEND_IMPLEMENTATION_PROMPT.md (relevant phase)
- **Backend API:** See backend analysis in FRONTEND_SPECIFICATION.md Section 3-6
- **Code Examples:** See FRONTEND_SPECIFICATION.md and FRONTEND_IMPLEMENTATION_PROMPT.md code blocks
- **Testing:** See FRONTEND_SPECIFICATION.md Section 9
- **Deployment:** See FRONTEND_SPECIFICATION.md Section 10

**Maintainers:** [@team]  
**Last Review:** 2026-06-04
