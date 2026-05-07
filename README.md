# Claude AI Spring Boot — Person & Reminder API

A multi-module Spring Boot 3.4.4 REST API exposing CRUD operations on `Person` and `Reminder` resources, secured with JWT/OAuth2 via Keycloak, backed by PostgreSQL, and deployable locally on Kubernetes using Skaffold.

**Version:** 1.0.10

### v1.0.10 — Per-tenant auth resolution and API keys (Phase 2)

The active tenant is now driven by request authentication, and a second authentication scheme
(`Authorization: ApiKey`) is supported alongside Bearer JWTs. No breaking API changes — every
existing client continues to land on the `default` tenant.

- **Tenant resolution from the JWT.** A new `TenantResolutionFilter` (wired into the API
  filter chain after `BearerTokenAuthenticationFilter`) reads the `tenant` claim from the
  authenticated JWT, looks the slug up via a Caffeine-backed `TenantSlugCache` (60 s TTL,
  1024 entries), verifies the tenant is `ACTIVE`, and pushes it onto `TenantContextHolder`
  for the duration of the request. Unknown slug, suspended tenant, or missing claim → **401
  application/problem+json** with `WWW-Authenticate: Bearer realm="person-api", ApiKey`.
  JWTs without a `tenant` claim no longer silently default — issue tokens with the claim set
  (e.g., `tenant: "default"` for the seeded tenant).
- **API key authentication.** `ApiKeyAuthenticationFilter` runs before
  `BearerTokenAuthenticationFilter` and accepts `Authorization: ApiKey pak_<keyId>_<secret>`.
  On success it populates the `SecurityContext` with the key's owner subject and tenant, so
  every downstream controller (`PersonController`, `ReminderController`, `ApiKeyController`)
  works identically under both schemes. Secrets are stored as SHA-256 digests and compared in
  constant time; revocation is non-destructive (`revoked_at` timestamp) and revoked keys
  return **401**.
- **`/api-keys` management endpoint.** New CRUD surface (Bearer JWT only) for issuing and
  listing keys scoped to the caller's tenant + subject:
  - `POST /api-keys` (201) — body `{ "label": "ci-bot" }`. Response includes the
    `plaintext` token **once** and never again. Persist it on the client side immediately.
  - `GET /api-keys` — paginated `PageResponse<ApiKeyResponse>`; never includes plaintext or
    secret hash.
  - `DELETE /api-keys/{id}` (204) — soft-revokes; another caller's key surfaces as **404**
    (IDOR closure), and a re-revoke also returns **404**.
- **Database.** Flyway V5 introduces `api_key (id, key_id UNIQUE, secret_hash, tenant_id FK,
  owner_subject, label, created_at, revoked_at)` with index `(tenant_id, owner_subject)`.
  V1–V4 still apply on a fresh DB; an existing v1.0.9 DB picks up V5 only.
- **Controller contract.** `PersonController` parameter type broadened from
  `JwtAuthenticationToken` to `Authentication` so Spring MVC binds the auth parameter under
  both schemes. `ApiKeyController` already used the broader contract.
- **Tests.** Two Layer-3 Testcontainers integration tests added against a real Postgres +
  real Flyway schema: `JwtTenantResolutionTest` (5 tests, drives tenant resolution end-to-end
  including suspended-tenant 401), `ApiKeyAuthFilterIntegrationTest` (5 tests covering happy
  path, unknown keyId, tampered secret, revoked key, suspended tenant). 236 unit/slice tests
  pass; the 19 Docker-gated tests run on CI.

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
  schema. The `dev` profile (`application-dev.yml`) overrides this to `create-drop` so local
  development (`mvn spring-boot:run -pl api`) continues unchanged — `dev` is the default
  active profile. In production (deploy with `--spring.profiles.active=prod` or omit `dev`),
  `validate` is in effect and the schema must already exist (created via migration tool or
  DBA script).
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
mvn spring-boot:run -pl api
```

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
| GET | `/persons` | List the caller's persons — returns `PageResponse<Person>` (paginated) |
| GET | `/persons/{id}` | Get caller's person by ID (404 if not owned or not found) |
| POST | `/persons` | Create person (201) — owner derived from JWT `sub` |
| PUT | `/persons/{id}` | Update caller's person (404 if not owned or not found) |
| DELETE | `/persons/{id}` | Delete caller's person (204, 404 if not owned or not found) |

### Reminder

| Method | Path | Description |
|--------|------|-------------|
| GET | `/reminders` | List the caller's reminders — returns `PageResponse<Reminder>` (paginated) |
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

**Person response:** above + `id`, `ownerSubject`, `address` (embedded), `createdAt`, `updatedAt`

**Reminder create request:** `title`, `description`, `remindAt` (must be in the future), `priority` (`LOW`/`MEDIUM`/`HIGH`), `personId`

**Reminder update request:** `title`, `description`, `remindAt`, `priority`, `status` (`PENDING`/`COMPLETED`/`CANCELLED`)

**Reminder response:** above + `id`, `ownerSubject`, `person` (full nested record), `createdAt`, `updatedAt`

## Running Tests

```shell
mvn verify
```
