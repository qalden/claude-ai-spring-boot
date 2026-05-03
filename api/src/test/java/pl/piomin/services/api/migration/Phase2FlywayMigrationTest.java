package pl.piomin.services.api.migration;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.Statement;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(
    webEnvironment = SpringBootTest.WebEnvironment.NONE,
    properties = {
        "spring.flyway.enabled=true",
        "spring.jpa.hibernate.ddl-auto=none",
        "spring.security.oauth2.resourceserver.jwt.jwk-set-uri=http://localhost/jwks"
    }
)
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Testcontainers(disabledWithoutDocker = true)
class Phase2FlywayMigrationTest {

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
    private DataSource dataSource;

    @Test
    void apiKeyTable_exists() throws Exception {
        try (Connection c = dataSource.getConnection();
             Statement s = c.createStatement();
             ResultSet rs = s.executeQuery(
                 "SELECT to_regclass('public.api_key') AS t")) {
            rs.next();
            assertThat(rs.getString("t")).isEqualTo("api_key");
        }
    }

    @Test
    void uniqueIndex_keyId_exists() throws Exception {
        try (Connection c = dataSource.getConnection();
             Statement s = c.createStatement();
             ResultSet rs = s.executeQuery(
                 "SELECT indexname FROM pg_indexes " +
                 "WHERE tablename = 'api_key' AND indexname = 'uk_api_key_key_id'")) {
            assertThat(rs.next()).as("uk_api_key_key_id index must exist").isTrue();
        }
    }

    @Test
    void compositeIndex_tenantOwner_exists() throws Exception {
        try (Connection c = dataSource.getConnection();
             Statement s = c.createStatement();
             ResultSet rs = s.executeQuery(
                 "SELECT indexname FROM pg_indexes " +
                 "WHERE tablename = 'api_key' AND indexname = 'idx_api_key_tenant_owner'")) {
            assertThat(rs.next()).as("idx_api_key_tenant_owner index must exist").isTrue();
        }
    }

    @Test
    void foreignKey_apiKey_to_tenant_exists_with_restrict() throws Exception {
        try (Connection c = dataSource.getConnection();
             Statement s = c.createStatement();
             ResultSet rs = s.executeQuery(
                 "SELECT confdeltype FROM pg_constraint " +
                 "WHERE conname = 'fk_api_key_tenant'")) {
            assertThat(rs.next()).as("fk_api_key_tenant constraint must exist").isTrue();
            // 'r' = RESTRICT in pg_constraint.confdeltype
            assertThat(rs.getString("confdeltype")).isEqualTo("r");
        }
    }
}
