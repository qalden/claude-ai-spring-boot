# Claude AI Spring Boot — Person & Reminder API

A multi-module Spring Boot 3.4.4 REST API exposing CRUD operations on `Person` and `Reminder` resources, secured with JWT/OAuth2 via Keycloak, backed by PostgreSQL, and deployable locally on Kubernetes using Skaffold.

**Version:** 1.0.15

### v1.0.15 — Mobile purple-theme redesign & component test coverage

Presentation-layer reskin of the Expo mobile app to the violet design system,
plus the first component-test suite for the theme-tokenized UI. **No backend,
schema, or API changes** — this release touches only `mobile/`.

**Theme tokenization:**

- Semantic color tokens (`primary`, `surface`, `danger*`, `gray*`, `textPrimary`,
  `textSecondary`, …) are defined once in `mobile/src/config/theme.ts` and referenced
  everywhere. No stray hex values remain in component `StyleSheet` definitions.
- Components refactored to resolve every color from the theme, so the palette can be
  swapped by editing one file.

**Test suite (new):**

- `@testing-library/react-native` v14 harness wired up (`test-renderer` peer,
  `@expo/vector-icons` jest mock, `moduleNameMapper`).
- Component tests for `EmptyState`, `PriorityBadge`, `StatusBadge`, and
  `ContactChecklistRow` assert that rendered styles trace back to theme tokens.
- **23 tests across 5 suites, all passing** (`cd mobile && npm test`).

### v1.0.14 — Backend API Stabilization & Bug Fixes

Test suite stabilization and critical bug fixes to unblock full integration test execution.

**Key fixes:**

- **Fixed compile error in test code:** Added missing `TenantTestSupport.mintJwtPostProcessor(String subject, String tenant)` helper method used by 10+ test classes. This method returns a Spring Security JWT `RequestPostProcessor` for MockMvc test requests. Without it, all tests failed to compile.
- **Fixed duplicate Flyway migration:** Two SQL files both claimed version 5 (`V5__api_keys.sql` and `V5__add_reminder_person_index.sql`). Renamed the index migration to `V6__add_reminder_person_index.sql`, unblocking integration tests that rely on Flyway migration validation.

**Test suite status:**
- All 257 unit tests pass (4 intentionally skipped)
- All 4 Testcontainers-based integration tests now pass (previously failing on duplicate migration)
- Full CI suite runs to completion in CircleCI

**No schema changes. No new features.**

## Frontend Phase 5: Production & Deployment

A fully containerized, production-ready React SPA with optimized bundle splitting, Docker multi-stage build, nginx reverse proxy, and Kubernetes manifests.

**Key additions:**

- **Code splitting via Vite `manualChunks`:** Vendor libraries (React, Router, Query, Forms, HTTP) are split into separate cacheable chunks, reducing the main app bundle from 397 KB to ~85 KB. Users downloading only changed code after updates.
- **Multi-stage Dockerfile:** `node:20-alpine` builds the Vite app with Keycloak/API URLs baked in as build args; `nginx:1.27-alpine` serves the static dist/ folder with gzip compression, security headers, and SPA routing.
- **nginx configuration:** Reverse proxies `/api/` to the backend, handles SPA client-side routing (`try_files $uri $uri/ /index.html`), sets immutable caching for versioned assets, and provides a `/healthz` endpoint for Docker and Kubernetes health checks.
- **Docker Compose integration:** Frontend container builds on `docker-compose up`, uses `http://localhost:8080/api` and `http://localhost:8180` (Keycloak) for local development.
- **Kubernetes manifests:** `frontend-deployment.yaml` and `frontend-service.yaml` define a 1-replica deployment with liveness/readiness probes.
- **CI/CD extension:** New `docker-build` CircleCI job builds the production image with `/api` proxy (for in-cluster k8s deployment) and runs a smoke test against `/healthz`.

**Deployment paths:**
- **Local dev:** `npm run dev` on port 3000 (Vite dev server with hot reload)
- **Docker Compose:** `docker-compose up frontend` — nginx-served SPA on `localhost:3000` with direct backend access
- **Kubernetes:** `kubectl apply -f k8s/frontend-*.yaml` — nginx-served SPA with API proxied to `person-api:8080` via nginx

### v1.0.13 — Code review findings addressed (review of pr-1 branch)

Security hardening, correctness fixes, and code quality improvements across HIGH, MEDIUM, and LOW priority findings from the pr-1 code review. No new features; no client-visible API changes (except HTTP 422 replacing 409 for Reminder state-machine violations).

**HIGH priority**

- **H1 (multi-tenancy delete isolation):** `PersonService.delete` now calls `countByPersonIdAndTenantIdAndOwnerSubject` (owner-scoped) instead of the owner-agnostic `countByPersonIdAndTenantId`. A user's delete can no longer be blocked by another user's reminders, and the count is no longer disclosed to callers who do not own those reminders.
- **H2 (@CurrentUser fails closed):** `CurrentUserArgumentResolver.resolveArgument` now throws `AuthenticationCredentialsNotFoundException` instead of returning `null` when no authenticated principal is present. Defence-in-depth against misconfigured security; in production the filter chain enforces auth before any controller is reached.
- **H3 (missing reminder.person_id index):** Added `V5__add_reminder_person_index.sql` — `CREATE INDEX idx_reminder_person_id ON reminder(person_id)`. Fixes full table scans on `findByPersonId`, `countByPersonIdAndTenantIdAndOwnerSubject`, and the PostgreSQL FK check on person `DELETE`.

**MEDIUM priority**

- **M1 (redundant save() removed):** `PersonService.update` and `ReminderService.update` no longer call `repository.save()` on managed entities. JPA dirty checking handles persistence automatically inside a `@Transactional` method.
- **M2 (N+1 query pattern retained with justification):** `ReminderService.findByPersonId` retains the `existsByIdAndTenantIdAndOwnerSubject` pre-check to return a distinct HTTP 404 for "person not found" vs "no reminders". Two queries are intentional here.
- **M3 (HTTP status mapping):** Introduced `ReminderStateException` for state-machine violations. `ReminderService.update` now wraps domain-level `IllegalStateException` as `ReminderStateException`. `GlobalExceptionHandler` maps `ReminderStateException` → 422 Unprocessable Content and retains `IllegalStateException` → 409 for the resource-conflict delete-guard path.
- **M4 (request body size limit):** Added `server.tomcat.max-http-form-post-size`, `server.tomcat.max-swallow-size`, and `spring.servlet.multipart` limits to `application.yml`.
- **M5 (dead methods removed):** Removed unbounded `findAll(String)` from `PersonService` and `ReminderService`, and removed the non-paginated list variant `findByPersonId(String, Long)` from `ReminderService`. Controllers always used the paginated variants.

**LOW priority**

- **L1 (duplicate capPageSize):** Extracted to `PageUtils.capPageSize()` in the controller package; `PersonController` and `ReminderController` delegate to it.
- **L4 (Objects.hash(id) replaced):** Both `Person` and `Reminder` use `id.hashCode()` directly instead of `Objects.hash(id)` (which creates a wrapper array on every call).
- **L5 (TenantFilter path matching):** `shouldNotFilter` uses `request.getServletPath()` instead of `request.getRequestURI()`. Servlet path is already stripped of context-path and is not URL-encoded, making prefix matching reliable for any deployment context.

### v1.0.13 (prior entry) — Six high-band findings (review of v1.0.12)

Defensive hardening pass from a code review of v1.0.12. No new features; no DB migration;
no client-visible API changes. All six findings from the review have been addressed.

- **Controller auth decoupling (H2).** `PersonController` and `ReminderController` no longer
  import `JwtAuthenticationToken`. A new `@CurrentUser` annotation and
  `CurrentUserArgumentResolver` (registered via `WebMvcConfig`) resolve the authenticated
  principal name from `SecurityContextHolder`. Controllers depend only on `String` —
  switching to opaque tokens or any other auth mechanism requires no controller changes.
- **`JpaConfig` conditional removed (H3).** The `@ConditionalOnProperty` guard on
  `spring.jpa.hibernate.ddl-auto` was semantically meaningless (activated on any value,
  including `none`). `JpaConfig` is now an unconditional `@Configuration @EnableJpaAuditing`
  class. `@DataJpaTest` slices continue to use their own inner `@EnableJpaAuditing` class.
- **`DELETE /persons/{id}` reminder guard verified (H4).** The guard introduced in v1.0.10
  (C4) is confirmed in place. Service-level and controller-level tests covering the 409 path
  already existed; this finding is closed as already-resolved.
- **`@Future` on `ReminderUpdateRequest.remindAt` (H5).** The update DTO was missing the
  `@Future` constraint that `ReminderCreateRequest` already carried, allowing callers to
  reschedule a reminder to the past. Added `@Future`; added `update_pastRemindAt_returns400`
  and `update_missingRemindAt_returns400` slice tests to `ReminderControllerTest`.
- **CircleCI machine executor for Testcontainers (H6).** Switched from `cimg/openjdk:21.0`
  (no Docker daemon) to the `machine: ubuntu-2204:current` executor so
  `FlywayMigrationIntegrationTest` runs against real Postgres in CI instead of being silently
  skipped. Maven cache restoration is preserved.
- **Keycloak wildcard redirect URIs locked (H7).** `keycloak/realm-export.json` (dev):
  `redirectUris` changed from `["*"]` to the known localhost callback URLs; ROPC
  (`directAccessGrantsEnabled`) kept enabled for dev smoke-test convenience.
  `k8s/keycloak-realm-configmap.yaml` (prod-shaped k8s): `redirectUris` locked to
  `https://api.example.com/*` (operators must replace with the real host before applying)
  and `directAccessGrantsEnabled` set to `false` (ROPC is deprecated in OAuth 2.1).

### v1.0.12 — Fix dev profile 409 on every endpoint (C-DEV1)

The `dev` profile was non-functional: `DefaultTenantInitializer` was gated on
`spring.flyway.enabled=true`, which is false in dev. So the tenant filter never loaded,
`TenantContextHolder` was always empty, and every business endpoint returned 409 Conflict.

Two separate concerns were tangled onto `spring.flyway.enabled`:

1. **Test-slice isolation** (`@WebMvcTest`, `@DataJpaTest`) — slices must not load the
   initializer because they have no DB to query.
2. **Dev-profile schema seeding** — dev disables Flyway (using Hibernate `create-drop`), so
   V2's `INSERT INTO tenant` never ran and the default tenant row was absent.

**Fix:**

- `DefaultTenantInitializer` is now gated on `app.tenancy.default-tenant.enabled`
  (`matchIfMissing=true`). The test `application.yml` sets this to `false` to protect slices.
  The dev profile does not touch this property — the initializer loads normally in dev.
- A new `DevTenantSeeder` (`@Profile("dev") CommandLineRunner`) seeds the default tenant
  idempotently at startup. It runs before the `ApplicationReadyEvent` that the initializer
  listens to, so the tenant is present when the initializer caches it.

No schema changes. No new dependencies.

### v1.0.11 — Response DTOs (H1 — prerequisite for open-in-view: false)

All REST endpoints now return dedicated response records (`PersonResponse`, `ReminderResponse`)
instead of raw JPA entities. This decouples the API shape from the database schema and is the
prerequisite for disabling `spring.jpa.open-in-view` (M9, deferred to a later release).

**Breaking changes for consumers relying on the previous response shape:**

- `ownerSubject` is **no longer present** in `GET /persons/*`, `POST /persons`,
  `PUT /persons/{id}`, or any reminder response. It was the JWT `sub` of the caller — callers
  already know their own identity. Consumers asserting on this field must be updated.
- `address` is no longer a nested object in person responses; address fields (`street`, `city`,
  `country`, `zipCode`) remain top-level (matching the previous flattened serialisation from
  `Person.getStreet()` etc.).
- Reminder responses nest a `PersonSummary` (`id`, `firstName`, `lastName`, `email`) instead of
  the full person entity. The previous shape exposed `person.ownerSubject`, which is now gone.

**No changes to request DTOs, service layer, or database schema.**

### v1.0.10 — Five critical hardening fixes (review of v1.0.9)

Defensive fixes from a code review of v1.0.9. No new features. Two new error paths are
formalised: `DELETE /persons/{id}` returns **409** when reminders block the delete (C4),
and the tenant filter returns **503** when the default tenant is missing or non-active
(C2/C5). Both are abnormal conditions; the happy path is unchanged.

- **Profile default removed (C1).** `application.yml` no longer sets
  `spring.profiles.active: dev`. Base config is prod-safe (`ddl-auto: validate`, Flyway enabled);
  the `dev` profile is now strictly opt-in via `SPRING_PROFILES_ACTIVE=dev`. Without this fix,
  every environment loaded the dev profile by default, enabling `create-drop` schema management
  in places where it must never run.
- **Tenant filter fail-fast on null cache (C2).** `TenantFilter` now returns **503** with a
  `application/problem+json` body when `cachedDefaultTenant` is null. Previously the filter
  passed the request through with no tenant context, letting downstream code operate without
  isolation. Defence-in-depth for any pre-`ApplicationReadyEvent` request window.
- **Flyway clean disabled in every environment (C3).** `application.yml` pins
  `spring.flyway.clean-disabled: true`. Recent Flyway releases default this to true, but pinning
  it explicitly prevents an upgrade or accidental override from re-enabling the destructive
  `clean` operation. `FlywayMigrationIntegrationTest#flywayClean_isDisabled` asserts the live
  Flyway bean has the property set.
- **`DELETE /persons/{id}` blocks when reminders reference the person (C4).** The service now
  counts reminders for the target person (scoped by tenant, regardless of owner) and refuses
  with a clear message: `Cannot delete person: N reminder(s) still reference it. Delete
  reminders first.` Replaces the previous behaviour of relying on the database FK constraint
  to surface a generic 409 with no actionable detail.
- **Suspended default tenant refuses to start (C5).** `DefaultTenantInitializer` now throws on
  startup if the loaded `default` tenant is not `ACTIVE`, so the app cannot serve requests with
  a `SUSPENDED` tenant in cache. The filter has a matching defensive 503 path for any future
  cache-refresh code that could land an invalid tenant after startup.

No DB migration in this release. No POM dependency changes.

### v1.0.9 — Flyway upgrade safety and tenant JSON suppression (review fixes for v1.0.8)

Three small, additive fixes applied after a code review of v1.0.8. No new behavior.

- **Flyway upgrade path from v1.0.7 (C1).** `application.yml` now sets
  `spring.flyway.baseline-on-migrate: true` with `baseline-version: 1`. On a fresh database,
  V1–V4 still run from scratch. On an existing v1.0.7 database (which has `person`/`reminder`
  tables but no `flyway_schema_history`), Flyway baselines at V1 — V1 is skipped and V2–V4
  apply on top. v1.0.8 would have failed to boot against any populated v1.0.7 schema.
- **Schema/entity drift detection in tests (C2).** `FlywayMigrationIntegrationTest` now sets
  `spring.jpa.hibernate.ddl-auto=validate` (was `none`). After Flyway builds the schema,
  Hibernate cross-checks every `@Entity` column against it. Any future drift between the
  migrations and entity mappings now fails CI instead of slipping into production.
- **`tenant` field hidden from API responses (M6).** `Person.getTenant()` and
  `Reminder.getTenant()` carry `@JsonIgnore`. Without this, every `GET /persons/*` and
  `GET /reminders/*` response would include a `"tenant": {...}` block — contradicting the
  v1.0.8 promise of no client-visible API changes. Two new controller tests
  (`findById_response_doesNotExposeTenant*`) lock the wire format in place.

No DB migration in this release. No POM dependency changes.

### v1.0.8 — Flyway migrations and multi-tenant data model

- **Flyway is the schema-of-record in prod.** `spring.flyway.enabled: true` by default (V1–V4
  migrations applied on startup). `application-dev.yml` keeps Hibernate `create-drop` for fast
  local iteration. Tests continue to use H2 + `create-drop` with Flyway disabled.
- **Multi-tenant data model introduced.** A new `tenant` table is seeded with a `default` tenant.
  All existing `Person` and `Reminder` rows are scoped to this default tenant (`tenant_id` column,
  backfilled on migration). No client-visible API changes in this release.
- **Per-tenant per-owner email uniqueness.** `Person.email` uniqueness changed from global
  `UNIQUE(email)` to `UNIQUE(tenant_id, owner_subject, email)`. Two persons under different
  tenants may share an email address.
- **TenantContextHolder.** ThreadLocal-backed holder (modelled on `SecurityContextHolder`) sets
  the active tenant for every request via a `OncePerRequestFilter`. Disabled in dev/test profiles.
- **Testcontainers integration test.** `FlywayMigrationIntegrationTest` runs V1–V4 migrations
  against a real Postgres container and asserts the default tenant row and composite indexes exist.
- **Roadmap:** Phase 2 (v1.0.9) will introduce per-tenant auth resolution and API keys.
  Phases 3–6 add generic `Subject` abstraction, delivery channels, and ops hardening.

### v1.0.7 — Pagination, DDL safety, and actuator hardening

**Breaking change:** `GET /persons` and `GET /reminders` (including `GET /reminders?personId={id}`)
no longer return a bare JSON array. They now return a stable pagination envelope:

```json
{
  "content": [ ... ],
  "page": 0,
  "size": 20,
  "totalElements": 42,
  "totalPages": 3
}
```

Clients that relied on the previous array shape must be updated to read `content`.

- **Pagination on list endpoints (M4).** All three list endpoints (`GET /persons`,
  `GET /reminders`, `GET /reminders?personId={id}`) accept standard Spring `Pageable`
  parameters (`page`, `size`, `sort`). Defaults: `page=0`, `size=20`. Maximum `size` is
  capped at **100** — requests for larger pages are silently reduced. A page number beyond
  the total number of pages returns an empty `content` array (no error). Results remain
  scoped to the authenticated user's `ownerSubject` across all pages.
- **DDL-auto safety (M3 follow-up).** `application.yml` now defaults
  `spring.jpa.hibernate.ddl-auto: validate`. A stray production startup no longer wipes the
  schema. The `dev` profile (`application-dev.yml`) overrides this to `create-drop` for local
  development. The `dev` profile is **opt-in** — set `SPRING_PROFILES_ACTIVE=dev` (or pass
  `--spring.profiles.active=dev`) when running locally. With no profile set, `validate` is in
  effect and the schema must already exist (created via migration tool or DBA script).
- **Actuator hardening (M2, preventative).** `application.yml` documents the safe
  `management.*` configuration to use when `spring-boot-starter-actuator` is later added
  (`health` and `info` only, no details). A dedicated `SecurityFilterChain` (Order 2) in
  `ApiSecurityConfig` explicitly permits `/actuator/health` and `/actuator/info` without
  authentication, and requires `ROLE_admin` for every other `/actuator/**` path — unauthenticated
  requests return **401**, never a leaky **404**. This chain is active now and simply matches
  no requests until actuator is added to the classpath.

### v1.0.6 — Security hardening

A defence-in-depth security pass closed the issues listed below. Backwards-incompatible API
shape changes are noted explicitly.

- **Per-user ownership model (IDOR closure).** Every `Person` and `Reminder` has an
  `ownerSubject` column populated server-side from the JWT `sub` claim on create. All
  reads, updates, and deletes are scoped to the calling user. Cross-owner access returns
  **404** (not 403) to avoid disclosing record existence. Reminders can only reference a
  `Person` owned by the same user.
- **Request DTOs (mass-assignment closure).** JPA entities are no longer used as
  request bodies. New DTOs (`PersonRequest`, `ReminderCreateRequest`,
  `ReminderUpdateRequest`) define the JSON boundary, with Bean-Validation
  (`@NotBlank`, `@Email`, `@Future`, `@Size`, `@NotNull`). Clients cannot inject `id`,
  `ownerSubject`, audit timestamps, or — for updates — re-assign `personId`.
- **Swagger filter-chain regression fixed (C3).** `WebSecurityCustomizer.ignoring()` is
  gone. Swagger / OpenAPI paths now flow through their own ordered `SecurityFilterChain`
  with `permitAll()` outside `prod` and **`denyAll()`** under `--spring.profiles.active=prod`,
  so the SpringDoc starter can stay on the classpath without exposure.
- **JWT validation hardened (H1).** `application.yml` declares `audiences:
  [person-api]` and pins `jws-algorithms: [RS256]`. A new
  `KeycloakJwtAuthenticationConverter` (in the `security` module) extracts
  `realm_access.roles` into `ROLE_*` authorities and sets the principal name to the JWT
  `sub`.
- **docker-compose secrets and host bindings (H3).** All host ports bind to
  `127.0.0.1`. Postgres, pgAdmin, and Keycloak credentials are read from `.env` via
  `${VAR:?required}` references — no defaults. `pgadmin4:8.14` is pinned (no more
  `:latest`). Copy `.env.example` to `.env` and replace every value before bringing
  the stack up. `.env` is gitignored.
- **Global exception handler (M1).** `@RestControllerAdvice` returns RFC-7807
  `ProblemDetail` bodies with stable, generic `detail` strings. SQL state, stack traces,
  binding-error pretty-prints, and exception class names never reach clients
  (`server.error.include-*: never`). Internal details are logged server-side at WARN/ERROR
  with the original exception.

> **Local development only.** `docker-compose.yaml` is for development on a trusted
> machine. Never expose this stack to a public network or use it in production.

### v1.0.5 — Rich Domain Model refactor
`Person` and `Reminder` entities replaced their anemic getter/setter design with a rich domain model:
- Public constructors enforce required-field invariants (`firstName`, `lastName`, `email`; `title`, `remindAt`, `person`).
- No public setters for `id`, `createdAt`, or `updatedAt` — audit fields are JPA-managed only.
- `Person` exposes `updateContactDetails()`, `updateAddress()`, and `changeEmail()` (with `@` validation).
- `Reminder` exposes `reschedule()`, `changePriority()`, `markCompleted()`, and `cancel()` with status-transition guards (`IllegalStateException` on illegal transitions).
- `Address` introduced as a JPA `@Embeddable` value object grouping street/city/country/zipCode.

## Modules

| Module | Description |
|--------|-------------|
| `security` | OAuth2 JWT resource server library — `KeycloakJwtAuthenticationConverter` bean; consumers declare their own `SecurityFilterChain` |
| `api` | Spring Boot application — Person & Reminder CRUD REST API; owns the `SecurityFilterChain`s |

## Prerequisites

- Java 21
- Maven 3.9+
- Docker / Docker Compose
- Minikube + kubectl (for Kubernetes)
- Skaffold (for local Kubernetes dev loop)

## Running Locally with Docker Compose

```shell
cp .env.example .env       # then edit .env and replace every placeholder
docker compose --env-file .env up -d
SPRING_PROFILES_ACTIVE=dev mvn spring-boot:run -pl api
```

> The `dev` profile is **opt-in**. Without it, the api boots with prod-safe defaults
> (`ddl-auto: validate`, Flyway enabled) and will fail to start unless the schema already
> exists. Local devs should always set `SPRING_PROFILES_ACTIVE=dev`.

API is available at `http://localhost:8080`.

## Running on Kubernetes with Skaffold

```shell
minikube start
skaffold dev
```

API: `http://$(minikube ip):30081`
Keycloak: `http://$(minikube ip):30080`

## Authentication

Two schemes are accepted. Both populate the same `Authentication` and resolve to the same
tenant + owner — controller logic is identical regardless of which one the caller used.

### Bearer JWT

The token must be issued by the configured Keycloak realm, **must have `aud=person-api`**
(or whatever `JWT_AUDIENCE` is set to), and be signed with `RS256`. Tokens missing the
audience or using a different algorithm are rejected with **401**. The token **must also
carry a `tenant` claim** (the tenant slug, e.g. `"default"`); JWTs without it are
rejected with **401**.

```shell
curl -X POST http://localhost:8080/realms/spring-boot/protocol/openid-connect/token \
  -d "grant_type=password" \
  -d "client_id=api-client" \
  -d "client_secret=api-secret" \
  -d "username=testuser" \
  -d "password=testpassword"

curl -H "Authorization: Bearer $TOKEN" http://localhost:8080/persons
```

### API Key

```
Authorization: ApiKey pak_<keyId>_<secret>
```

Mint via `POST /api-keys` while authenticated with a Bearer JWT — the response includes the
`plaintext` token exactly once. The key inherits the issuer's tenant and owner subject, so
every record it touches is scoped identically to records created via JWT.

```shell
curl -H "Authorization: ApiKey pak_a1b2c3..._xyz..." http://localhost:8080/persons
```

Unknown key id, tampered secret, revoked key, or suspended tenant → **401**.

## API Endpoints

All endpoints require either `Authorization: Bearer <jwt>` or `Authorization: ApiKey <token>`
(see **Authentication** above). Records are scoped to the authenticated user's tenant and
subject; a record owned by another user — or in another tenant — appears as **404**.

### API Key

`/api-keys` is **JWT-only** (you cannot mint or revoke keys with another key).

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api-keys` | Mint a new key (201) — response includes `plaintext` exactly once |
| GET | `/api-keys` | List the caller's keys — paginated, no plaintext or hash returned |
| DELETE | `/api-keys/{id}` | Revoke key (204, 404 if not owned, already revoked, or missing) |

### Person

| Method | Path | Description |
|--------|------|-------------|
| GET | `/persons` | List the caller's persons — returns `PageResponse<PersonResponse>` (paginated) |
| GET | `/persons/{id}` | Get caller's person by ID (404 if not owned or not found) |
| POST | `/persons` | Create person (201) — owner derived from JWT `sub` |
| PUT | `/persons/{id}` | Update caller's person (404 if not owned or not found) |
| DELETE | `/persons/{id}` | Delete caller's person (204; 404 if not owned or not found; **409** if reminders still reference it) |

### Reminder

| Method | Path | Description |
|--------|------|-------------|
| GET | `/reminders` | List the caller's reminders — returns `PageResponse<ReminderResponse>` (paginated) |
| GET | `/reminders?personId={id}` | List caller's reminders for one person — paginated (404 if person not owned/missing) |
| GET | `/reminders/{id}` | Get caller's reminder by ID (404 if not owned or not found) |
| POST | `/reminders` | Create reminder (201, 400 invalid, 404 if `personId` not owned by caller) |
| PUT | `/reminders/{id}` | Update caller's reminder (404 if not owned or not found) |
| DELETE | `/reminders/{id}` | Delete caller's reminder (204, 404 if not owned or not found) |

### Pagination parameters (list endpoints)

| Parameter | Default | Description |
|-----------|---------|-------------|
| `page` | 0 | Zero-based page number |
| `size` | 20 | Items per page (max 100; larger values are capped silently) |
| `sort` | unsorted | Field and direction, e.g. `sort=email,asc` |

Response envelope:
```json
{
  "content": [ ... ],
  "page": 0,
  "size": 20,
  "totalElements": 42,
  "totalPages": 3
}
```

Example `POST /persons` body:
```json
{
  "firstName": "Jane",
  "lastName": "Doe",
  "email": "jane@example.com",
  "phone": "+1234567890",
  "birthDate": "1990-01-15",
  "gender": "FEMALE",
  "street": "123 Main St",
  "city": "Springfield",
  "country": "US",
  "zipCode": "12345"
}
```

Example `POST /reminders` body:
```json
{
  "title": "Buy milk",
  "description": "2% organic",
  "remindAt": "2999-05-01T09:00:00",
  "priority": "MEDIUM",
  "personId": 1
}
```

`status` is server-controlled — new reminders always start `PENDING`. Use
`PUT /reminders/{id}` with `"status": "COMPLETED"` (or `"CANCELLED"`) to transition; the
underlying entity rejects illegal transitions with **409 Conflict**. The `personId` of an
existing reminder cannot be changed via update.

### Error responses

All non-2xx responses are RFC-7807 `application/problem+json` documents:

```json
{
  "type": "about:blank",
  "title": "Bad Request",
  "status": 400,
  "detail": "Validation failed",
  "errors": { "email": "must be a well-formed email address" }
}
```

The `detail` field never contains SQL state, stack traces, or exception class names.

## Fields

**Person request:** `firstName`, `lastName`, `email`, `phone`, `birthDate`, `gender` (`MALE`/`FEMALE`/`OTHER`), `street`, `city`, `country`, `zipCode`

**Person response:** `id`, `firstName`, `lastName`, `email`, `phone`, `birthDate`, `gender`, `street`, `city`, `country`, `zipCode`, `createdAt`, `updatedAt`

**Reminder create request:** `title`, `description`, `remindAt` (must be in the future), `priority` (`LOW`/`MEDIUM`/`HIGH`), `personId`

**Reminder update request:** `title`, `description`, `remindAt`, `priority`, `status` (`PENDING`/`COMPLETED`/`CANCELLED`)

**Reminder response:** `id`, `title`, `description`, `remindAt`, `status`, `priority`, `person` (`id`, `firstName`, `lastName`, `email`), `createdAt`, `updatedAt`

## Running Tests

```shell
mvn verify
```
