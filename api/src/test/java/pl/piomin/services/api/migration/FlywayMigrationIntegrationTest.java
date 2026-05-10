package pl.piomin.services.api.migration;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import pl.piomin.services.api.entity.TenantStatus;
import pl.piomin.services.api.repository.TenantRepository;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.Statement;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Verifies that all Flyway migrations V1-V4 apply cleanly against a real Postgres instance
 * and that the expected data shapes (default tenant row, indexes) are present.
 *
 * Requires Docker. Skipped automatically when Docker is unavailable (e.g. local dev without daemon).
 * Runs in CI where Docker is always present.
 */
@SpringBootTest(
    webEnvironment = SpringBootTest.WebEnvironment.NONE,
    properties = {
        "spring.flyway.enabled=true",
        // validate (not none) so Hibernate cross-checks every entity column against the
        // Flyway-built schema. If V1-V4 ever drift from the @Entity mappings, this test fails.
        "spring.jpa.hibernate.ddl-auto=validate",
        "spring.security.oauth2.resourceserver.jwt.jwk-set-uri=http://localhost/jwks"
    }
)
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Testcontainers(disabledWithoutDocker = true)
class FlywayMigrationIntegrationTest {

    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine")
        .withDatabaseName("testdb")
        .withUsername("test")
        .withPassword("test");

    @DynamicPropertySource
    static void configureProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", postgres::getJdbcUrl);
        registry.add("spring.datasource.username", postgres::getUsername);
        registry.add("spring.datasource.password", postgres::getPassword);
        registry.add("spring.jpa.properties.hibernate.dialect",
            () -> "org.hibernate.dialect.PostgreSQLDialect");
    }

    @Autowired
    private TenantRepository tenantRepository;

    @Autowired
    private DataSource dataSource;

    @Autowired
    private Flyway flyway;

    @Test
    void allMigrations_applyCleanly_defaultTenantExists() {
        // The Spring context booted successfully — Flyway V1-V4 all applied
        var defaultTenant = tenantRepository.findBySlug("default");
        assertThat(defaultTenant).isPresent();
        assertThat(defaultTenant.get().getName()).isEqualTo("Default Tenant");
        assertThat(defaultTenant.get().getStatus()).isEqualTo(TenantStatus.ACTIVE);
        assertThat(defaultTenant.get().getExternalId()).isNotNull();
    }

    @Test
    void compositeIndex_person_tenantOwner_exists() throws Exception {
        try (Connection conn = dataSource.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(
                 "SELECT indexname FROM pg_indexes " +
                 "WHERE tablename = 'person' AND indexname = 'idx_person_tenant_owner'")) {
            assertThat(rs.next()).as("idx_person_tenant_owner index must exist on person").isTrue();
        }
    }

    @Test
    void compositeIndex_reminder_tenantOwner_exists() throws Exception {
        try (Connection conn = dataSource.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(
                 "SELECT indexname FROM pg_indexes " +
                 "WHERE tablename = 'reminder' AND indexname = 'idx_reminder_tenant_owner'")) {
            assertThat(rs.next()).as("idx_reminder_tenant_owner index must exist on reminder").isTrue();
        }
    }

    @Test
    void personTable_hasUniqueConstraint_tenantOwnerEmail() throws Exception {
        try (Connection conn = dataSource.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(
                 "SELECT conname FROM pg_constraint " +
                 "WHERE conname = 'uk_person_tenant_owner_email'")) {
            assertThat(rs.next()).as("uk_person_tenant_owner_email constraint must exist").isTrue();
        }
    }

    @Test
    void flywayClean_isDisabled() {
        // Locks in C3: application.yml must keep `spring.flyway.clean-disabled: true` so a
        // Flyway upgrade or accidental config change can never re-enable destructive cleans.
        assertThat(flyway.getConfiguration().isCleanDisabled())
            .as("flyway clean must be disabled in every environment")
            .isTrue();
    }

    @Test
    void defaultTenantExternalId_matchesFixedUuid() {
        var defaultTenant = tenantRepository.findBySlug("default").orElseThrow();
        assertThat(defaultTenant.getExternalId().toString())
            .isEqualTo("00000000-0000-0000-0000-000000000001");
    }
}
