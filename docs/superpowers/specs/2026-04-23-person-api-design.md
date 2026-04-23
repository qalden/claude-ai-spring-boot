# Person API — Design Spec
**Date:** 2026-04-23  
**Status:** Approved

## Overview

A Spring Boot REST API exposing CRUD operations on a `Person` entity, secured with JWT/OAuth2 via Keycloak, backed by PostgreSQL, and deployed locally on Kubernetes using Skaffold.

---

## Module Structure

Multi-module Maven project with two modules:

```
claude-ai-spring-boot/          ← parent POM (aggregator, no code)
├── security/                   ← reusable security library module
│   └── src/main/java/pl/piomin/services/security/
│       └── SecurityConfig.java  (OAuth2 resource server config, JWT decoder bean)
└── api/                        ← runnable Spring Boot application module
    └── src/main/java/pl/piomin/services/api/
        ├── PersonApplication.java
        ├── entity/Person.java
        ├── repository/PersonRepository.java
        ├── service/PersonService.java
        └── controller/PersonController.java
```

- `security` is a plain library jar (no `@SpringBootApplication`), providing `SecurityConfig` as a Spring `@Configuration` class.
- `api` declares `security` as a Maven dependency and picks up security beans via component scanning.
- Maven groupId: `pl.piomin.services`, artifactId: `claude-ai-spring-boot` (parent), `security`, `api`.
- Version: `1.0.0`.

---

## Person Entity

**Class:** `pl.piomin.services.api.entity.Person`  
**Table:** `person`

| Field | Type | Constraints |
|-------|------|-------------|
| `id` | `Long` | PK, auto-generated |
| `firstName` | `String` | not null |
| `lastName` | `String` | not null |
| `email` | `String` | unique, not null |
| `phone` | `String` | nullable |
| `birthDate` | `LocalDate` | nullable |
| `gender` | `enum Gender` | values: MALE, FEMALE, OTHER; nullable |
| `street` | `String` | nullable |
| `city` | `String` | nullable |
| `country` | `String` | nullable |
| `zipCode` | `String` | nullable |
| `createdAt` | `LocalDateTime` | auto-set on insert via JPA auditing |
| `updatedAt` | `LocalDateTime` | auto-set on update via JPA auditing |

JPA auditing enabled via `@EnableJpaAuditing` + `@CreatedDate` / `@LastModifiedDate`.

---

## REST API

Base path: `/persons`  
All endpoints require a valid Bearer JWT in the `Authorization` header. Unauthenticated requests return `401 Unauthorized`.

| Method | Path | Request Body | Response | Description |
|--------|------|-------------|----------|-------------|
| GET | `/persons` | — | `200 List<Person>` | List all persons |
| GET | `/persons/{id}` | — | `200 Person` / `404` | Get person by ID |
| POST | `/persons` | `Person` (no id) | `201 Person` | Create person |
| PUT | `/persons/{id}` | `Person` | `200 Person` / `404` | Update person |
| DELETE | `/persons/{id}` | — | `204` / `404` | Delete person |

No role-based access control — any authenticated user (valid JWT) has full access.

---

## Security

- Spring Security configured as an **OAuth2 Resource Server** validating JWTs.
- JWT public keys fetched from Keycloak's JWKS endpoint:  
  `http://keycloak:8080/realms/spring-boot/protocol/openid-connect/certs`
- Configured via `spring.security.oauth2.resourceserver.jwt.issuer-uri` in `application.yml`.
- `SecurityConfig` in the `security` module: disables CSRF, sets all requests to require authentication, configures JWT decoder.

**Keycloak setup:**
- Realm: `spring-boot`
- Client: `api-client` (confidential, standard flow)
- Test user: `testuser` / `testpassword`
- Realm config bootstrapped from `keycloak/realm-export.json` at startup.

---

## Infrastructure

### Kubernetes manifests (`k8s/`)

| File | Resource |
|------|----------|
| `postgres-statefulset.yaml` | PostgreSQL StatefulSet + PersistentVolumeClaim |
| `postgres-service.yaml` | ClusterIP Service for PostgreSQL (port 5432) |
| `keycloak-deployment.yaml` | Keycloak Deployment in dev mode |
| `keycloak-service.yaml` | NodePort Service for Keycloak (nodePort 30080) |
| `api-deployment.yaml` | Spring Boot app Deployment |
| `api-service.yaml` | NodePort Service for API (nodePort 30081) |
| `configmap.yaml` | DB URL, Keycloak issuer URI |
| `secret.yaml` | DB username/password (base64) |

### Skaffold (`skaffold.yaml`)

- Builder: `jib` — builds directly into Minikube's image registry, no Docker daemon needed.
- Deployer: `kubectl` — applies all manifests in `k8s/`.
- `skaffold dev` watches source files, rebuilds and redeploys on changes.

### Docker Compose (`docker-compose.yaml`)

Runs PostgreSQL and Keycloak only — for local development outside Kubernetes.

---

## Testing Strategy

### `security` module
- Unit tests verifying `SecurityConfig` bean wiring and JWT decoder configuration.

### `api` module
- **`PersonRepositoryTest`** — `@DataJpaTest` with H2 in-memory:
  - Positive: save, findById, findAll, update, delete
  - Negative: email uniqueness violation, findById not-found
- **`PersonControllerTest`** — `@WebMvcTest` with mocked `PersonService`:
  - Authenticated requests (mocked JWT via `@WithMockUser` / `SecurityMockMvcRequestPostProcessors`): all 5 endpoints return expected status codes
  - Unauthenticated requests: all endpoints return `401`
- **`PersonServiceTest`** — pure unit tests with mocked `PersonRepository`:
  - Positive: all CRUD operations
  - Negative: not-found throws exception

### CI — CircleCI (`.circleci/config.yml`)
- Executor: `cimg/openjdk:21.0`
- Steps: checkout → Maven dependency cache → `mvn verify`
- Maven dependency caching between runs.

---

## Out of Scope

- Role-based access control (RBAC)
- Integration tests against real PostgreSQL/Keycloak
- Helm charts or production cluster deployment
- Pagination on list endpoint
