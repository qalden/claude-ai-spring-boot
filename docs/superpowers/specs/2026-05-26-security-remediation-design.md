# Security Remediation v1.0.13 Design

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix all 11 security findings (2 HIGH, 4 MEDIUM, 5 LOW) and implement secrets management for both local development and production Kubernetes before merging v1.0.13 to main.

**Architecture:** Layered atomic remediation organized into four interdependent phases: (1) secrets infrastructure setup, (2) credential purge and rotation, (3) code security fixes, (4) CI/CD scanning integration. All changes committed in single PR to maintain clean deployment history.

**Tech Stack:** Sealed Secrets (K8s), environment files (.env.local for docker-compose), OWASP Dependency-Check, Trivy, detect-secrets, CircleCI.

---

## Phase 1: Secrets Infrastructure Setup

### Sealed Secrets for Kubernetes

Install sealed-secrets-controller in K8s and generate a sealing key. This allows committing encrypted secrets to the repository while keeping the sealing key in the cluster.

**Files to create:**
- `k8s/sealed-secret-datasource.yaml` — Sealed version of datasource credentials
- `k8s/sealed-secret-keycloak-client.yaml` — Sealed version of Keycloak client secret
- `docs/k8s-secrets-setup.md` — Instructions for deploying sealed-secrets controller and sealing key

**Process:**
1. For local development: skip sealed-secrets. Use .env.local file (easier, no cluster needed).
2. For production K8s: Operators manually deploy sealed-secrets controller once, generate and store sealing key out-of-band (not in repo).
3. Generate sealed secrets using `kubeseal` CLI with the cluster's public key (available after controller deploys).
4. Commit sealed secrets to repo (safe for version control—only decryptable with the cluster's private sealing key).
5. Document operator setup steps in k8s-secrets-setup.md so new deployments know how to bootstrap.

### Docker Compose Environment Setup

Use `.env.local` file (git-ignored) for local development credentials, falling back to `.env` (committed, with safe defaults) in production docker-compose.

**Files to create:**
- `.env` — Committed defaults: DB_USERNAME=postgres, DB_PASSWORD=postgres_dev_only (explicit "dev only" password)
- `.env.local.example` — Template for local override (not committed): DB_USERNAME, DB_PASSWORD, KEYCLOAK_CLIENT_SECRET
- `.gitignore` — Add `.env.local` entry

**Files to modify:**
- `docker-compose.yml` — Add `env_file: [.env, .env.local]` section to database and keycloak services

---

## Phase 2: Credential Purge and Rotation

### Remove Committed Secrets

**Files to modify:**
- `keycloak/realm-export.json` — Remove hardcoded clientSecret on line 10, replace with environment variable reference
- `keycloak/realm-export.json` — Remove hardcoded test password ("testpassword") on line 32, replace with placeholder
- `k8s/secret.yaml` — Remove base64-encoded credentials (lines 7-8), replace with reference to sealed-secrets

**Credentials to rotate (out-of-band process, not in PR code):**
1. Keycloak realm: Regenerate client secret for "person-api" client
2. PostgreSQL: Set new password for postgres user (update in local .env.local, K8s sealed-secret, and running cluster)
3. Document rotation steps for operators in `docs/credentials-rotation.md`

---

## Phase 3: Code Security Fixes

### H-2: Fail-Fast on Missing Datasource Credentials

**File:** `api/src/main/java/pl/piomin/services/api/config/DatasourceHealthCheck.java` (new)

Create a `@Component` with `@PostConstruct` that validates DB_USERNAME and DB_PASSWORD env vars exist at startup. Throw `IllegalStateException` with clear message if missing (fail-closed, not silent misconfiguration).

**File:** `api/src/main/resources/application.yml` — Remove fallback defaults:
```yaml
# BEFORE (lines 21-23):
datasource:
  username: ${DB_USERNAME:postgres}
  password: ${DB_PASSWORD:postgres}

# AFTER:
datasource:
  username: ${DB_USERNAME}
  password: ${DB_PASSWORD}
```

### M-1: Scoped Delete Operations at Repository Level

**File:** `api/src/main/java/pl/piomin/services/api/repository/PersonRepository.java` (modify)
- Add new method: `void deleteByIdAndTenantIdAndOwnerSubject(Long id, String tenantId, String ownerSubject);`
- No implementation needed; Spring Data JPA generates it

**File:** `api/src/main/java/pl/piomin/services/api/repository/ReminderRepository.java` (modify)
- Add new method: `void deleteByIdAndTenantIdAndOwnerSubject(Long id, String tenantId, String ownerSubject);`

**File:** `api/src/main/java/pl/piomin/services/api/service/PersonService.java` (modify line ~73)
```java
// BEFORE:
personRepository.deleteById(id);

// AFTER:
personRepository.deleteByIdAndTenantIdAndOwnerSubject(id, tenantId, userId);
```

**File:** `api/src/main/java/pl/piomin/services/api/service/ReminderService.java` (modify line ~93)
```java
// BEFORE:
reminderRepository.deleteById(id);

// AFTER:
reminderRepository.deleteByIdAndTenantIdAndOwnerSubject(id, tenantId, userId);
```

### M-2: JWT Audience Validation — Code-Level Pin + Keycloak Config

**File:** `security/src/main/java/pl/piomin/services/security/JwtAudienceValidator.java` (new)
- Create custom validator that explicitly checks `jwt.getAudience()` contains "person-api"
- Throw `JwtException` with message "Missing or invalid audience claim" if missing or wrong
- Returns void if valid (successful validation is lack of exception)

**File:** `security/src/main/java/pl/piomin/services/security/KeycloakJwtAuthenticationConverter.java` (modify)
- Add call to `JwtAudienceValidator.validate(jwt)` before returning authentication token
- JwtException will propagate up as 401 Unauthorized (Spring Security handles JwtException)
- Add test assertion: negative test that rejects token with missing/wrong audience

**File:** `keycloak/realm-export.json` (modify)
- Add audience mapper to "person-api" client scope:
  ```json
  "protocolMappers": [
    {
      "name": "audience",
      "protocol": "openid-connect",
      "protocolMapper": "oidc-audience-mapper",
      "config": {
        "included.client.audience": "person-api"
      }
    }
  ]
  ```

### M-3: Narrow Exception Mapping — Domain-Specific Exceptions Only

**File:** `api/src/main/java/pl/piomin/services/api/web/GlobalExceptionHandler.java` (modify)

Replace broad `IllegalStateException` handler with domain-specific handlers:
```java
// BEFORE (line ~76):
@ExceptionHandler(IllegalStateException.class)
public ResponseEntity<ProblemDetail> handleIllegalState(IllegalStateException ex) {
    ProblemDetail detail = ProblemDetail.forStatus(HttpStatus.CONFLICT);
    detail.setDetail(ex.getMessage());  // RISK: echoes internal message
    return ResponseEntity.status(HttpStatus.CONFLICT).body(detail);
}

// AFTER: Replace with
@ExceptionHandler(ReminderStateException.class)
public ResponseEntity<ProblemDetail> handleReminderState(ReminderStateException ex) {
    ProblemDetail detail = ProblemDetail.forStatus(HttpStatus.UNPROCESSABLE_ENTITY);
    detail.setDetail("Reminder state transition not allowed");  // Generic message
    return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY).body(detail);
}
```

This maps only domain exceptions to safe messages, preventing information leakage.

### M-4: Disable Password Grant in Keycloak + Brute-Force Protection

**File:** `keycloak/realm-export.json` (modify)

1. Find "person-api" client section, set `directAccessGrantsEnabled: false` (currently true)
2. At realm level, add brute-force protection config:
   ```json
   "bruteForceProtected": true,
   "failureFactor": 30,
   "maxDeltaTimeSeconds": 900,
   "minQuickLoginWaitSeconds": 60,
   "permanentLockout": false,
   "waitIncrementSeconds": 60
   ```

### L-1: CORS Configuration Documentation

**File:** `api/src/main/java/pl/piomin/services/api/config/WebMvcConfig.java` (modify)

Add comment explaining CORS decision:
```java
// CORS is not configured. Browser blocks cross-origin requests by default.
// If a SPA frontend is added, enable with @CrossOrigin or CorsRegistry.
// For now, API assumes same-origin requests or explicit CORS from API gateway.
```

### L-2: Free-Text Field Validation

**File:** `api/src/main/java/pl/piomin/services/api/dto/PersonRequest.java` (modify)

Add `@Pattern` validation to free-text fields:
```java
@Pattern(regexp = "^[\\p{L}\\p{N}\\s\\-.,()'']{1,100}$", message = "Invalid name format")
private String name;

@Pattern(regexp = "^[\\p{L}\\p{N}\\s\\-.,/#]{1,100}$", message = "Invalid street format")
private String street;

@Pattern(regexp = "^[\\p{L}\\p{N}\\s\\-]{1,100}$", message = "Invalid city format")
private String city;

@Pattern(regexp = "^[A-Z]{2}$", message = "Country code must be 2 uppercase letters (ISO 3166-1 alpha-2)")
private String country;

@Pattern(regexp = "^[0-9]{5,10}$", message = "Zip code must be 5-10 digits")
private String zipCode;

@Pattern(regexp = "^[\\p{L}\\p{N}\\s\\-.,(){}<>@!?:;'\"&%$#\\n]{0,500}$", message = "Invalid description format")
private String description;
```

**File:** `api/src/main/java/pl/piomin/services/api/dto/ReminderCreateRequest.java` (modify)

Add `@Pattern` to description field (same as above).

**File:** `api/src/main/java/pl/piomin/services/api/dto/ReminderUpdateRequest.java` (modify)

Add `@Pattern` to description field (same as above).

**Tests:** Add negative test case in `PersonControllerTest` and `ReminderControllerTest` asserting 400 Bad Request for invalid format.

### L-3: Pagination Sort Allow-Listing

**File:** `api/src/main/java/pl/piomin/services/api/controller/PageUtils.java` (modify)

Add sort validation method:
```java
private static final Set<String> ALLOWED_PERSON_SORT_FIELDS = Set.of(
    "id", "createdAt", "updatedAt", "name", "phone"
);

private static final Set<String> ALLOWED_REMINDER_SORT_FIELDS = Set.of(
    "id", "createdAt", "updatedAt", "description", "status"
);

public static Pageable capAndValidateSortFields(Pageable pageable, Set<String> allowedFields) {
    if (pageable.getSort().isEmpty()) return pageable;
    
    for (Sort.Order order : pageable.getSort()) {
        if (!allowedFields.contains(order.getProperty())) {
            throw new IllegalArgumentException("Sort by '" + order.getProperty() + "' not allowed");
        }
    }
    return pageable;
}
```

Update PersonController GET to validate:
```java
pageable = PageUtils.capAndValidateSortFields(pageable, PageUtils.ALLOWED_PERSON_SORT_FIELDS);
```

Update ReminderController GET to validate:
```java
pageable = PageUtils.capAndValidateSortFields(pageable, PageUtils.ALLOWED_REMINDER_SORT_FIELDS);
```

**Tests:** Add negative test asserting 400 Bad Request for invalid sort field.

### L-4: ThreadLocal Async Safety Documentation

**File:** `api/src/main/java/pl/piomin/services/api/tenancy/TenantContextHolder.java` (modify)

Add class-level JavaDoc:
```java
/**
 * ThreadLocal-based tenant context holder for request-scoped tenant resolution.
 * 
 * THREAD SAFETY: Safe for synchronous request handling and servlet threads.
 * NOT SAFE for async execution (@Async, CompletableFuture, parallel streams).
 * If async work is added, implement MutableObject propagation or use structured concurrency.
 */
```

### L-5: Swagger UI Access Control — Explicit Profile Hardening

**File:** `api/src/main/resources/application.yml` (modify)

Add explicit active profile default and springdoc configuration:
```yaml
spring:
  profiles:
    active: ${SPRING_PROFILES_ACTIVE:dev}  # Explicitly default to dev (not blank)

springdoc:
  swagger-ui:
    enabled: true  # Enabled by default in dev
```

**File:** `api/src/main/resources/application-prod.yml` (modify or create)

Explicitly disable swagger-ui in production:
```yaml
springdoc:
  swagger-ui:
    enabled: false
  api-docs:
    enabled: false
```

**Rationale:** Swagger UI is a useful development tool but should be hidden from production networks. Setting `enabled: false` in the prod profile prevents the swagger-ui.html endpoint from being served and disables OpenAPI document generation in production.

---

## Phase 4: CI/CD Scanning Integration

### OWASP Dependency-Check

**File:** `.circleci/config.yml` (modify)

Add job step:
```yaml
- run:
    name: OWASP Dependency-Check
    command: |
      curl -o dependency-check.zip https://github.com/jeremylong/DependencyCheck_Home/releases/download/v9.0.0/dependency-check-9.0.0-release.zip
      unzip dependency-check.zip
      ./dependency-check/bin/dependency-check.sh --project "Person API" --scan . --format JSON --out reports/
      # Fail build if any CRITICAL or HIGH vulnerabilities found
      CRIT=$(jq '[.reportSchema.vulnerabilities[]? | select(.severity=="CRITICAL")] | length' reports/dependency-check-report.json)
      HIGH=$(jq '[.reportSchema.vulnerabilities[]? | select(.severity=="HIGH")] | length' reports/dependency-check-report.json)
      if [ "$CRIT" -gt 0 ] || [ "$HIGH" -gt 0 ]; then echo "Found $CRIT CRITICAL, $HIGH HIGH vulnerabilities"; exit 1; fi
```

**Threshold:** Fail build if any CRITICAL or HIGH severity vulnerabilities detected. MEDIUM/LOW are warnings only (recorded but don't block).

### Trivy Container Scanning

**File:** `.circleci/config.yml` (modify)

Add job step:
```yaml
- run:
    name: Trivy Image Scanning
    command: |
      curl -sfL https://raw.githubusercontent.com/aquasecurity/trivy/main/contrib/install.sh | sh -s -- -b /usr/local/bin
      # Scan the build base image for CRITICAL and HIGH vulnerabilities
      trivy image --exit-code 1 --severity CRITICAL,HIGH maven:3.9-eclipse-temurin-21
```

**Threshold:** Fail build if any CRITICAL or HIGH severity image vulnerabilities detected.

### Secret Detection

**File:** `.circleci/config.yml` (modify)

Add job step:
```yaml
- run:
    name: Detect Secrets
    command: |
      pip install detect-secrets
      # Scan all files except .git, .env.local, node_modules, and test artifacts
      detect-secrets scan --all-files --force-use-all-plugins . \
        --exclude-files '(^\.git|\.env\.local|node_modules|target|build)' \
        > .secrets.baseline || true
      # Fail if any secrets detected (audit will show findings)
      detect-secrets audit .secrets.baseline 2>&1 | grep -q "No secrets" || exit 1
```

**Threshold:** Fail build if any secrets detected in any file (including JSON/YAML). Audit requires manual review of any findings.

### Configuration File Validation

**File:** `.circleci/config.yml` (modify)

Add validation step:
```yaml
- run:
    name: Validate No Committed Secrets
    command: |
      echo "Checking for hardcoded secrets in config files..."
      if grep -r "api-secret\|testpassword\|postgres:postgres" keycloak/realm-export.json k8s/*.yaml 2>/dev/null; then
        echo "ERROR: Hardcoded secrets found in configuration files"
        exit 1
      fi
      echo "✓ No hardcoded secrets in config files"
```

**Threshold:** Fail build if any known hardcoded secrets, test credentials, or default passwords found in committed config files.

---

## Testing Strategy

### Unit Tests
- Add `JwtAudienceValidatorTest` with negative case (missing audience claim)
- Add `DatasourceHealthCheckTest` with negative case (missing env var throws on startup)
- Extend `PageUtilsTest` with sort validation cases

### Integration Tests
- Extend `PersonControllerTest`: negative test for invalid free-text fields (400 Bad Request)
- Extend `ReminderControllerTest`: negative test for invalid description format (400 Bad Request)
- Extend `ReminderControllerTest`: verify delete fails if user is not owner (403 Forbidden)
- Extend `PersonControllerTest`: verify delete works only for owner, not for other users' persons (403 Forbidden)

### Manual Verification
- Deploy without .env.local (only .env with dev defaults): verify application starts with postgres_dev_only user
- Set SPRING_PROFILES_ACTIVE=prod and verify swagger-ui is inaccessible (404 on /swagger-ui.html)
- Call DELETE with JWT token lacking "person-api" in audience claim: verify 401 Unauthorized
- Call Reminder DELETE with wrong owner: verify 403 Forbidden (not 404 or 500)
- Call Reminder CREATE with description containing control characters: verify 400 Bad Request
- Call GET with sort=invalidField: verify 400 Bad Request
- Verify keycloak/realm-export.json can be imported to Keycloak without errors (contains no hardcoded secrets)

---

## Files Summary

### Files to Create (11)
- `docs/k8s-secrets-setup.md` — Sealed Secrets setup instructions
- `docs/credentials-rotation.md` — Operator guide for rotating credentials
- `k8s/sealed-secret-datasource.yaml` — Encrypted DB credentials
- `k8s/sealed-secret-keycloak-client.yaml` — Encrypted client secret
- `.env` — Committed dev defaults
- `.env.local.example` — Template for local overrides
- `api/src/main/resources/application-prod.yml` — Production profile with swagger disabled
- `api/src/main/java/pl/piomin/services/api/config/DatasourceHealthCheck.java` — Startup validation
- `security/src/main/java/pl/piomin/services/security/JwtAudienceValidator.java` — JWT audience validation
- `api/src/test/java/pl/piomin/services/security/JwtAudienceValidatorTest.java` — Audience validation test
- `api/src/test/java/pl/piomin/services/api/config/DatasourceHealthCheckTest.java` — Startup validation test

### Files to Modify (15)
- `api/src/main/resources/application.yml` — Remove credential defaults, set active profile default
- `docker-compose.yml` — Add env_file section
- `keycloak/realm-export.json` — Remove secrets, add audience mapper, enable brute-force, disable password grant
- `k8s/secret.yaml` — Replace with sealed-secrets reference
- `.gitignore` — Add .env.local
- `api/src/main/java/pl/piomin/services/api/repository/PersonRepository.java` — Add scoped delete method
- `api/src/main/java/pl/piomin/services/api/repository/ReminderRepository.java` — Add scoped delete method
- `api/src/main/java/pl/piomin/services/api/service/PersonService.java` — Use scoped delete
- `api/src/main/java/pl/piomin/services/api/service/ReminderService.java` — Use scoped delete
- `security/src/main/java/pl/piomin/services/security/KeycloakJwtAuthenticationConverter.java` — Add audience validation call
- `api/src/main/java/pl/piomin/services/api/web/GlobalExceptionHandler.java` — Replace broad exception with domain-specific
- `api/src/main/java/pl/piomin/services/api/controller/PageUtils.java` — Add sort validation
- `api/src/main/java/pl/piomin/services/api/tenancy/TenantContextHolder.java` — Add async safety doc
- `api/src/main/java/pl/piomin/services/api/controller/WebMvcConfig.java` — Add CORS doc
- `.circleci/config.yml` — Add security scanning steps

### Tests to Create/Extend (8)
- `api/src/test/java/pl/piomin/services/api/controller/PersonControllerTest.java` — Add field validation tests
- `api/src/test/java/pl/piomin/services/api/controller/ReminderControllerTest.java` — Add field validation + owner scoping tests
- `security/src/test/java/pl/piomin/services/security/JwtAudienceValidatorTest.java` — New audience validator test
- `api/src/test/java/pl/piomin/services/api/config/DatasourceHealthCheckTest.java` — New startup validation test
- `api/src/test/java/pl/piomin/services/api/controller/PageUtilsTest.java` — Extend with sort validation

---

## Definition of Done

All 11 security findings resolved:
- [ ] H-1: Committed secrets removed, sealed-secrets / .env setup complete
- [ ] H-2: Unsafe defaults removed, DatasourceHealthCheck fails fast
- [ ] M-1: DELETE operations use repository-scoped methods
- [ ] M-2: JWT audience validation in code + Keycloak config
- [ ] M-3: Broad exceptions replaced with domain-specific mappings
- [ ] M-4: Password grant disabled, brute-force protection enabled
- [ ] L-1 to L-5: All LOW priority hardening applied

Testing complete:
- [ ] All 213 existing tests pass
- [ ] 15+ new test cases added for security fixes (negative cases, boundary cases)
- [ ] Manual verification checklist passed
- [ ] No new security findings from OWASP Dependency-Check
- [ ] No HIGH/CRITICAL findings from Trivy
- [ ] No secrets detected by detect-secrets baseline

Documentation:
- [ ] K8s sealed-secrets setup documented
- [ ] Credentials rotation process documented
- [ ] Async safety note added to TenantContextHolder
- [ ] CORS decision documented in WebMvcConfig
- [ ] Profile default hardening documented in comments

Code Review:
- [ ] No comments about credential handling (only reference sealed-secrets doc)
- [ ] All finding remediations justified in commit message
- [ ] Ready for merge to main and production deployment

---

## Rollback Strategy

If issues discovered post-commit but pre-merge:
1. Revert commit if critical (within 1 hour)
2. If merged to main, hotfix on main with same remediation
3. Sealed-secrets key rotation if accidentally leaked in local setup

If sealed-secrets key is compromised:
1. Rotate K8s sealing key (re-encrypt all secrets)
2. Rotate database and Keycloak credentials in runtime environment
3. Re-commit sealed-secrets files with new key
