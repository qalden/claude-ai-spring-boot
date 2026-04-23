# Claude AI Spring Boot — Person API

A multi-module Spring Boot 3.4.4 REST API exposing CRUD operations on a `Person` resource, secured with JWT/OAuth2 via Keycloak, backed by PostgreSQL, and deployable locally on Kubernetes using Skaffold.

**Version:** 1.0.1

## Modules

| Module | Description |
|--------|-------------|
| `security` | OAuth2 JWT resource server configuration (reusable library) |
| `api` | Spring Boot application — Person CRUD REST API |

## Prerequisites

- Java 21
- Maven 3.9+
- Docker / Docker Compose
- Minikube + kubectl (for Kubernetes)
- Skaffold (for local Kubernetes dev loop)

## Running Locally with Docker Compose

```shell
docker compose up -d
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

## Obtaining a JWT Token

```shell
curl -X POST http://localhost:8080/realms/spring-boot/protocol/openid-connect/token \
  -d "grant_type=password" \
  -d "client_id=api-client" \
  -d "client_secret=api-secret" \
  -d "username=testuser" \
  -d "password=testpassword"
```

## API Endpoints

All endpoints require `Authorization: Bearer <token>`.

| Method | Path | Description |
|--------|------|-------------|
| GET | `/persons` | List all persons |
| GET | `/persons/{id}` | Get person by ID (404 if not found) |
| POST | `/persons` | Create person (201) |
| PUT | `/persons/{id}` | Update person (404 if not found) |
| DELETE | `/persons/{id}` | Delete person (204, 404 if not found) |

## Person Fields

`id`, `firstName`, `lastName`, `email`, `phone`, `birthDate`, `gender` (MALE/FEMALE/OTHER), `street`, `city`, `country`, `zipCode`, `createdAt`, `updatedAt`

## Running Tests

```shell
mvn test
```
