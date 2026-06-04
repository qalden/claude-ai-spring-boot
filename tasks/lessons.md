# Lessons Learned

## Session: pr-1 code review fixes (v1.0.13)

### L-001: When removing an import, verify all usages are gone
Removed `java.util.List` from `PersonService` when the `findAll(String)` list method was deleted.
Then needed it back because `PageImpl` constructor in tests still used it. Always grep for the
symbol before removing the import.

### L-002: Removing service methods must remove matching stubs in tests
Deleted `PersonService.findAll(String)` but left `when(repository.findAllByTenantIdAndOwnerSubject(TENANT_ID, OWNER)).thenReturn(...)` in `PersonServiceTest`. Mockito strict mode (`@ExtendWith(MockitoExtension.class)`) fails with `UnnecessaryStubbingException`. Rule: whenever a service method is deleted, grep for every mock invocation that was set up for it.

### L-003: MockHttpServletRequest sets requestURI but not servletPath
`new MockHttpServletRequest("GET", "/actuator/health")` sets `requestURI` to `/actuator/health`
but leaves `servletPath` as `""`. When switching `shouldNotFilter` from `getRequestURI()` to
`getServletPath()` (which is correct for production), the test must call
`request.setServletPath("/actuator/health")` explicitly. Always set both when mocking servlet paths.

### L-004: Tenant import must stay in PersonService even after removing List import
`PersonService` local variable `Tenant tenant` inside `findAll`, `findById`, `create`, and `delete`
all depend on the `pl.piomin.services.api.entity.Tenant` import. Removing the `List` import
accidentally removed the `Tenant` import in the same edit block. Keep imports grouped and review
each symbol before removing.

### L-005: Removing save() from ReminderService.update requires removing the save stub from its test
`ReminderServiceTest.update_correctOwner` had `when(repository.save(any(Reminder.class))).thenAnswer(...)`.
After the save() call was removed from the service, the stub became unnecessary and Mockito strict
mode failed. Always update mocks in lockstep with service changes.

### L-006: Distinct exception types for distinct HTTP statuses is the clean pattern
Using `IllegalStateException` for both "delete blocked by reminders" (409) and
"invalid state-machine transition" (422) forces the handler to inspect message content to
differentiate them — fragile and error-prone. The correct approach: introduce a named exception
(`ReminderStateException`) for the semantic case and keep the existing type for the resource-conflict case.
One exception type per HTTP status category; never reuse a generic exception for two different status codes.

### L-007: DatasourceHealthCheck must be profile-gated for tests
Created a `@PostConstruct` health check that validates DB_USERNAME/DB_PASSWORD env vars exist (H-2 fix).
But integration tests don't set these vars and don't need them (Testcontainers handles the DB).
Solution: annotate with `@Profile("prod")` so it only runs in production. Tests run without it.

### L-008: Security beans need conditional load for non-web test contexts
ApiSecurityConfig uses `http.securityMatcher()` which requires Spring MVC's `mvcHandlerMappingIntrospector`.
But FlywayMigrationIntegrationTest sets `spring.main.web-application-type=none` to avoid servlet overhead.
Solution: add `@ConditionalOnProperty(name="spring.main.web-application-type", havingValue="servlet", matchIfMissing=true)`
so security config is skipped entirely when there's no web app, avoiding the missing bean error.
