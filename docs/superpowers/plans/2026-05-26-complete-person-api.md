# Complete Person API v1.0.13 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix the failing test in CurrentUserArgumentResolverTest, verify all 14 modified files are consistent and properly integrated, and ensure the Person API v1.0.13 with multi-tenancy, pagination, Reminders, and OpenAPI is production-ready.

**Architecture:** The project is a multi-module Spring Boot 3.4.4 application with:
- `security` module: OAuth2/JWT resource server configuration + custom `@CurrentUser` argument resolver
- `api` module: Spring Boot application with Person and Reminder entities, JPA auditing, multi-tenant support via TenantContext, Flyway migrations, OpenAPI/Swagger docs, and custom exception handling
- Controllers now inject authenticated user ID via `@CurrentUser String userId` annotation instead of raw `JwtAuthenticationToken`
- Kubernetes manifests for deployment on Minikube with Skaffold for dev loop

**Tech Stack:** Java 21, Spring Boot 3.4.4, Spring Security OAuth2, Spring Data JPA, PostgreSQL 16, Keycloak 24, Flyway migrations, Testcontainers, SpringDoc OpenAPI, CircleCI

---

## File Map

| File | Status | Change |
|------|--------|--------|
| `pom.xml` | Modified | Version bump from 1.0.12 → 1.0.13 |
| `security/pom.xml` | Modified | Version bump 1.0.12 → 1.0.13 |
| `api/pom.xml` | Modified | Version bump 1.0.12 → 1.0.13 |
| `api/src/main/java/pl/piomin/services/api/config/WebMvcConfig.java` | **NEW (untracked)** | Registers `CurrentUserArgumentResolver` with Spring MVC |
| `api/src/main/java/pl/piomin/services/api/config/JpaConfig.java` | Modified | Verify JPA configuration is correct |
| `api/src/main/java/pl/piomin/services/api/security/CurrentUser.java` | Exists | Annotation for injecting current user ID |
| `api/src/main/java/pl/piomin/services/api/security/CurrentUserArgumentResolver.java` | Exists | Resolver implementation |
| `api/src/test/java/pl/piomin/services/api/security/CurrentUserArgumentResolverTest.java` | Exists | **FAILING TEST** — expects "alice" but gets null |
| `api/src/main/java/pl/piomin/services/api/controller/PersonController.java` | Modified | Changed from `JwtAuthenticationToken auth` → `@CurrentUser String userId` |
| `api/src/test/java/pl/piomin/services/api/controller/PersonControllerTest.java` | Modified | Updated test to work with new annotation |
| `api/src/main/java/pl/piomin/services/api/controller/ReminderController.java` | Modified | Changed from `JwtAuthenticationToken auth` → `@CurrentUser String userId` |
| `api/src/test/java/pl/piomin/services/api/controller/ReminderControllerTest.java` | Modified | Updated test to work with new annotation |
| `api/src/main/java/pl/piomin/services/api/dto/ReminderUpdateRequest.java` | Modified | Minor updates |
| `.circleci/config.yml` | Modified | Updated for v1.0.13 build |
| `keycloak/realm-export.json` | Modified | Updated realm config |
| `k8s/keycloak-realm-configmap.yaml` | Modified | Updated ConfigMap data |
| `README.md` | Modified | Updated for v1.0.13 |
| `.claude/settings.local.json` | Modified | Project-specific settings |

---

## Task 1: Fix CurrentUserArgumentResolverTest

**Files:**
- Modify: `api/src/test/java/pl/piomin/services/api/security/CurrentUserArgumentResolverTest.java`

**Problem:** The test creates an unauthenticated `UsernamePasswordAuthenticationToken("alice", null)`, but the resolver checks `auth.isAuthenticated()` and returns null for unauthenticated tokens. The test expects "alice".

- [ ] **Step 1: Read the failing test to understand the issue**

Run: `mvn test -pl api -Dtest=CurrentUserArgumentResolverTest 2>&1 | grep -A 10 "FAILURE"`

Expected: See failure message `expected: "alice" but was: null`

- [ ] **Step 2: Update test to create an authenticated token**

Modify line 53-54 in `CurrentUserArgumentResolverTest.java`:

```java
// OLD:
SecurityContextHolder.getContext().setAuthentication(
    new UsernamePasswordAuthenticationToken("alice", null));

// NEW: Create an authenticated token
UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken("alice", null);
auth.setAuthenticated(true);
SecurityContextHolder.getContext().setAuthentication(auth);
```

- [ ] **Step 3: Run the test to verify it passes**

Run: `mvn test -pl api -Dtest=CurrentUserArgumentResolverTest`
Expected: `BUILD SUCCESS` with 6 tests passed

- [ ] **Step 4: Commit**

```bash
git add api/src/test/java/pl/piomin/services/api/security/CurrentUserArgumentResolverTest.java
git commit -m "fix: set authenticated flag on test token in CurrentUserArgumentResolverTest"
```

---

## Task 2: Stage WebMvcConfig for Commit

**Files:**
- Stage: `api/src/main/java/pl/piomin/services/api/config/WebMvcConfig.java` (untracked)

The `WebMvcConfig.java` file is already correctly implemented and registers the `CurrentUserArgumentResolver`. It just needs to be staged and committed.

- [ ] **Step 1: Verify WebMvcConfig is correct**

Read the file to confirm it implements `WebMvcConfigurer` and registers the resolver:

Expected content at lines 13-19:
```java
@Configuration
public class WebMvcConfig implements WebMvcConfigurer {
    @Override
    public void addArgumentResolvers(List<HandlerMethodArgumentResolver> resolvers) {
        resolvers.add(new CurrentUserArgumentResolver());
    }
}
```

- [ ] **Step 2: Stage and commit WebMvcConfig**

```bash
git add api/src/main/java/pl/piomin/services/api/config/WebMvcConfig.java
git commit -m "feat: register CurrentUserArgumentResolver with Spring MVC"
```

---

## Task 3: Verify PersonControllerTest Passes

**Files:**
- Verify: `api/src/test/java/pl/piomin/services/api/controller/PersonControllerTest.java`
- Verify: `api/src/main/java/pl/piomin/services/api/controller/PersonController.java`

The PersonController has been modified to use `@CurrentUser String userId`. PersonControllerTest should be updated to provide this parameter correctly.

- [ ] **Step 1: Check PersonControllerTest for proper setup**

Run: `mvn test -pl api -Dtest=PersonControllerTest 2>&1 | tail -20`

Expected: All tests pass (24 tests in PersonControllerTest)

- [ ] **Step 2: If tests fail, examine the diff**

```bash
git diff api/src/test/java/pl/piomin/services/api/controller/PersonControllerTest.java | head -100
```

Expected: Tests should mock the `@CurrentUser` parameter injection, typically via:
- `@MockitoBean` for `PersonService`
- Mock objects configured to return expected values
- Tests exercising both authenticated (with user ID) and unauthenticated paths

- [ ] **Step 3: Run PersonControllerTest in isolation**

Run: `mvn test -pl api -Dtest=PersonControllerTest`
Expected: `BUILD SUCCESS`, 24 tests passed

- [ ] **Step 4: Commit changes (if any)**

If you made corrections to PersonControllerTest:
```bash
git add api/src/test/java/pl/piomin/services/api/controller/PersonControllerTest.java
git commit -m "fix: update PersonControllerTest for @CurrentUser parameter resolution"
```

---

## Task 4: Verify ReminderControllerTest Passes

**Files:**
- Verify: `api/src/test/java/pl/piomin/services/api/controller/ReminderControllerTest.java`
- Verify: `api/src/main/java/pl/piomin/services/api/controller/ReminderController.java`

Similar to PersonControllerTest, ReminderController has been modified to use `@CurrentUser String userId`.

- [ ] **Step 1: Check ReminderControllerTest for proper setup**

Run: `mvn test -pl api -Dtest=ReminderControllerTest 2>&1 | tail -20`

Expected: All tests pass (at least 20+ tests based on prior runs)

- [ ] **Step 2: If tests fail, examine the diff**

```bash
git diff api/src/test/java/pl/piomin/services/api/controller/ReminderControllerTest.java | head -150
```

Check for:
- Proper mocking of `ReminderService`
- Use of `.with(jwt())` for authenticated requests
- Proper handling of `@CurrentUser String userId` parameter

- [ ] **Step 3: Run ReminderControllerTest in isolation**

Run: `mvn test -pl api -Dtest=ReminderControllerTest`
Expected: `BUILD SUCCESS`, all tests passed

- [ ] **Step 4: Commit changes (if any)**

If you made corrections:
```bash
git add api/src/test/java/pl/piomin/services/api/controller/ReminderControllerTest.java
git commit -m "fix: update ReminderControllerTest for @CurrentUser parameter resolution"
```

---

## Task 5: Verify Version Consistency

**Files:**
- `pom.xml` (parent)
- `security/pom.xml`
- `api/pom.xml`
- `README.md`

Ensure all version references are consistently set to 1.0.13.

- [ ] **Step 1: Check parent POM version**

Run: `grep -A 1 '<version>' pom.xml | head -5`

Expected: First occurrence should be `<version>1.0.13</version>`

- [ ] **Step 2: Check security module version**

Run: `grep '<version>' security/pom.xml | head -1`

Expected: `<version>1.0.13</version>` (inherited from parent)

- [ ] **Step 3: Check API module version**

Run: `grep '<version>' api/pom.xml | head -1`

Expected: `<version>1.0.13</version>` (inherited from parent)

- [ ] **Step 4: Check README version reference**

Run: `grep -i 'version' README.md | head -3`

Expected: Version 1.0.13 mentioned prominently (e.g., "**Version:** 1.0.13")

- [ ] **Step 5: Commit version updates (if needed)**

```bash
git add pom.xml security/pom.xml api/pom.xml README.md
git commit -m "feat: bump version to 1.0.13"
```

---

## Task 6: Run Full Test Suite

**Files:**
- All test files across security and api modules

Verify that all 213 tests pass (previously: 212 passed + 1 failing = 213 total).

- [ ] **Step 1: Run full test suite**

Run: `mvn clean test`

Expected: `BUILD SUCCESS` with all tests passing (including the 6 CurrentUserArgumentResolverTest tests)

Example success output:
```
[INFO] Tests run: 213, Failures: 0, Errors: 0, Skipped: 6
[INFO] BUILD SUCCESS
```

- [ ] **Step 2: If Docker/Testcontainers tests are skipped, verify it's expected**

The Flyway migration integration tests will skip if Docker is not available (this is expected and acceptable for local dev).

- [ ] **Step 3: Review test results summary**

Run: `mvn clean test 2>&1 | grep -E 'Tests run:|BUILD|Results'`

Expected: Output showing total test count, zero failures

---

## Task 7: Verify Keycloak Configuration

**Files:**
- `keycloak/realm-export.json`
- `k8s/keycloak-realm-configmap.yaml`

Ensure Keycloak realm configuration is consistent across both files.

- [ ] **Step 1: Compare realm configurations**

Run:
```bash
# Extract JSON from ConfigMap
grep -A 50 'realm-export.json:' k8s/keycloak-realm-configmap.yaml > /tmp/configmap-realm.json

# Compare with file version
diff -u keycloak/realm-export.json /tmp/configmap-realm.json
```

Expected: Minimal differences (may have whitespace differences, that's okay)

- [ ] **Step 2: Verify critical realm properties**

Check `keycloak/realm-export.json` contains:
- `"realm": "spring-boot"`
- `"enabled": true`
- Client `api-client` with secret `api-secret`
- Test user `testuser` with password `testpassword`

Run: `grep -E '"realm"|"enabled"|api-client|testuser' keycloak/realm-export.json`

Expected: All four properties present

- [ ] **Step 3: Commit configuration updates (if needed)**

```bash
git add keycloak/realm-export.json k8s/keycloak-realm-configmap.yaml
git commit -m "chore: update Keycloak realm configuration for v1.0.13"
```

---

## Task 8: Verify CircleCI Configuration

**Files:**
- `.circleci/config.yml`

Ensure CI/CD pipeline is correctly configured for Java 21, Maven, and testing.

- [ ] **Step 1: Check CircleCI config structure**

Run: `cat .circleci/config.yml | grep -E 'version|jobs|image|mvn'`

Expected output includes:
- `version: 2.1`
- `openjdk:21.0` image
- `mvn verify` or `mvn clean test`

- [ ] **Step 2: Verify cache keys include all POMs**

The cache key should hash all three POM files:
```yaml
keys:
  - maven-{{ checksum "pom.xml" }}-{{ checksum "security/pom.xml" }}-{{ checksum "api/pom.xml" }}
```

Run: `grep -A 2 'restore_cache' .circleci/config.yml`

Expected: All three POM files in the checksum key

- [ ] **Step 3: Commit CI/CD updates (if needed)**

```bash
git add .circleci/config.yml
git commit -m "chore: update CircleCI configuration for v1.0.13"
```

---

## Task 9: Verify JPA Configuration

**Files:**
- `api/src/main/java/pl/piomin/services/api/config/JpaConfig.java`

Ensure JPA auditing and multi-tenant configuration is correct.

- [ ] **Step 1: Review JpaConfig changes**

Run: `git diff api/src/main/java/pl/piomin/services/api/config/JpaConfig.java | head -80`

Expected: Should see updates related to JPA auditing or multi-tenant support, not breaking changes

- [ ] **Step 2: Verify @EnableJpaAuditing is present**

Run: `grep -n '@EnableJpaAuditing' api/src/main/java/pl/piomin/services/api/config/JpaConfig.java`

Expected: One line showing `@EnableJpaAuditing` annotation

- [ ] **Step 3: Verify configuration bean is defined correctly**

Run: `grep -n '@Configuration' api/src/main/java/pl/piomin/services/api/config/JpaConfig.java`

Expected: One line showing `@Configuration` annotation

- [ ] **Step 4: Commit JPA config changes (if needed)**

```bash
git add api/src/main/java/pl/piomin/services/api/config/JpaConfig.java
git commit -m "chore: update JPA configuration for v1.0.13"
```

---

## Task 10: Verify Reminder DTO Updates

**Files:**
- `api/src/main/java/pl/piomin/services/api/dto/ReminderUpdateRequest.java`

The ReminderUpdateRequest DTO has been modified. Verify the changes are correct and don't break tests.

- [ ] **Step 1: Review ReminderUpdateRequest changes**

Run: `git diff api/src/main/java/pl/piomin/services/api/dto/ReminderUpdateRequest.java`

Expected: Minor changes such as:
- Adding/removing fields
- Changing annotations
- Updating JavaDoc

All changes should be backward-compatible or justified by spec requirements

- [ ] **Step 2: Run Reminder-related tests**

Run: `mvn test -pl api -Dtest=ReminderServiceTest`
Expected: `BUILD SUCCESS`, all tests pass

- [ ] **Step 3: Commit DTO changes**

```bash
git add api/src/main/java/pl/piomin/services/api/dto/ReminderUpdateRequest.java
git commit -m "chore: update ReminderUpdateRequest DTO for v1.0.13"
```

---

## Task 11: Review and Update README

**Files:**
- `README.md`

Ensure README reflects current state of v1.0.13 with all features documented.

- [ ] **Step 1: Check README version**

Run: `head -10 README.md | grep -i version`

Expected: Shows version 1.0.13

- [ ] **Step 2: Verify key sections are present**

README should include:
- Overview of project
- Module structure (security + api)
- Prerequisites (Java 21, Maven, Docker, Kubernetes)
- Running with Docker Compose
- Running on Kubernetes with Skaffold
- Obtaining JWT tokens from Keycloak
- API endpoints documentation
- Person fields
- Running tests

Run: `grep -i -E 'version|module|prerequisite|docker|kubernetes|skaffold|token|endpoint|field|test' README.md | head -20`

Expected: All key topics mentioned

- [ ] **Step 3: Verify API endpoint examples are current**

Check `/persons` endpoints in README match the actual controller implementation.

- [ ] **Step 4: Commit README updates**

```bash
git add README.md
git commit -m "docs: update README for Person API v1.0.13"
```

---

## Task 12: Final Verification Build

**Files:**
- All project files

Run a complete clean build to ensure everything compiles and tests pass.

- [ ] **Step 1: Clean build entire project**

Run: `mvn clean verify`

Expected: `BUILD SUCCESS` with all modules compiling and tests passing

Output should include:
```
[INFO] claude-ai-spring-boot .............................. SUCCESS
[INFO] security ........................................... SUCCESS
[INFO] api ................................................ SUCCESS
[INFO] Tests run: 213, Failures: 0, Errors: 0, Skipped: 6
```

- [ ] **Step 2: Verify JAR artifacts are created**

Run: `ls -lh api/target/api-1.0.13.jar security/target/security-1.0.13.jar`

Expected: Both JAR files exist and have reasonable size (>1MB for api, <500KB for security)

- [ ] **Step 3: Stage all remaining changes**

```bash
git status
```

If there are any modified tracked files not yet staged, add them:

```bash
git add -A
git status
```

- [ ] **Step 4: Create final integration commit if needed**

If there are staged changes:
```bash
git commit -m "feat: complete Person API v1.0.13 with @CurrentUser integration and fixes"
```

Otherwise, skip this step.

---

## Task 13: Tag Release and Document

**Files:**
- `.git/refs/tags/` (implicit)

Create a git tag for the completed release.

- [ ] **Step 1: Create annotated tag for v1.0.13**

```bash
git tag -a v1.0.13 -m "Person API v1.0.13: @CurrentUser integration, multi-tenant support, Flyway migrations, Reminders, OpenAPI, pagination, security hardening"
```

- [ ] **Step 2: View tag information**

Run: `git tag -l v1.0.13 -n 3`

Expected: Shows the full tag message with feature list

- [ ] **Step 3: Verify all commits since last tag are included**

Run: `git log v1.0.12..HEAD --oneline`

Expected: Shows all commits that went into v1.0.13 (the current branch should be ahead of v1.0.12)

---

## Success Criteria

✅ **All 213 tests pass** (including the 6 CurrentUserArgumentResolverTest tests)
✅ **No test failures or errors** (6 skipped tests due to Docker unavailability is expected)
✅ **All 14 modified files are committed** with clear, semantic commit messages
✅ **Version is consistently 1.0.13** across all POM files and README
✅ **WebMvcConfig is tracked** in git and properly registered
✅ **PersonController and ReminderController** use `@CurrentUser String userId` consistently
✅ **README reflects v1.0.13 features** including Reminders, multi-tenancy, OpenAPI, pagination
✅ **Clean full build succeeds** with `mvn clean verify`
✅ **JAR artifacts are created** in both security and api modules

---
