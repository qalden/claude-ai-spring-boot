package pl.piomin.services.api.integration;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import pl.piomin.services.api.entity.ApiKey;
import pl.piomin.services.api.entity.Person;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.entity.TenantStatus;
import pl.piomin.services.api.repository.ApiKeyRepository;
import pl.piomin.services.api.repository.PersonRepository;
import pl.piomin.services.api.repository.TenantRepository;
import pl.piomin.services.api.security.ApiKeyMinter;
import pl.piomin.services.api.tenancy.TenantContextHolder;
import pl.piomin.services.api.tenancy.TenantSlugCache;

import java.lang.reflect.Field;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Layer 3 integration test for the {@code Authorization: ApiKey <token>} authentication path.
 *
 * Mirrors {@link JwtTenantResolutionTest} but exercises the API-key filter chain end-to-end
 * against a real Postgres + Flyway-applied schema. Verifies happy-path tenant + owner scoping
 * plus four 401 failure modes (unknown keyId, tampered secret, revoked key, suspended tenant).
 */
@SpringBootTest(
    webEnvironment = SpringBootTest.WebEnvironment.MOCK,
    properties = {
        "spring.flyway.enabled=true",
        "spring.jpa.hibernate.ddl-auto=none",
        "spring.security.oauth2.resourceserver.jwt.jwk-set-uri=http://localhost/jwks"
    }
)
@AutoConfigureMockMvc
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Testcontainers(disabledWithoutDocker = true)
class ApiKeyAuthFilterIntegrationTest {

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
    private MockMvc mockMvc;

    @Autowired
    private TenantRepository tenantRepo;

    @Autowired
    private PersonRepository personRepo;

    @Autowired
    private ApiKeyRepository apiKeyRepo;

    @Autowired
    private ApiKeyMinter minter;

    @Autowired
    private TenantSlugCache tenantSlugCache;

    @MockitoBean
    private JwtDecoder jwtDecoder;

    @BeforeEach
    void cleanState() {
        apiKeyRepo.deleteAll();
        personRepo.deleteAll();
        tenantRepo.findAll().stream()
            .filter(t -> !"default".equals(t.getSlug()))
            .forEach(tenantRepo::delete);
        TenantContextHolder.clear();
    }

    @AfterEach
    void teardown() {
        apiKeyRepo.deleteAll();
        personRepo.deleteAll();
        tenantRepo.findAll().stream()
            .filter(t -> !"default".equals(t.getSlug()))
            .forEach(tenantRepo::delete);
        tenantSlugCache.invalidate("acme");
        tenantSlugCache.invalidate("suspended-tenant");
        TenantContextHolder.clear();
    }

    private static String authHeader(String plaintext) {
        return "ApiKey " + plaintext;
    }

    @Test
    void validApiKey_returns200_andScopesQueryToTenantAndOwner() throws Exception {
        Tenant defaultTenant = tenantRepo.findBySlug("default").orElseThrow();
        Tenant acme = tenantRepo.save(new Tenant("acme", "Acme Inc"));

        ApiKeyMinter.Result minted = minter.mint(acme, "alice", "ci-bot");
        apiKeyRepo.save(minted.entity());

        personRepo.save(new Person(acme, "alice", "Acme1", "User", "a1@acme.test"));
        personRepo.save(new Person(acme, "alice", "Acme2", "User", "a2@acme.test"));

        personRepo.save(new Person(defaultTenant, "alice", "Def1", "User", "a1@default.test"));
        personRepo.save(new Person(defaultTenant, "alice", "Def2", "User", "a2@default.test"));

        personRepo.save(new Person(acme, "bob", "Bob1", "User", "b1@acme.test"));
        personRepo.save(new Person(acme, "bob", "Bob2", "User", "b2@acme.test"));

        mockMvc.perform(get("/api/v1/persons").param("size", "100")
                .header(HttpHeaders.AUTHORIZATION, authHeader(minted.plaintext())))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content.length()").value(2))
            .andExpect(jsonPath("$.totalElements").value(2))
            .andExpect(jsonPath("$.content[?(@.email == 'a1@default.test')]").isEmpty())
            .andExpect(jsonPath("$.content[?(@.email == 'a2@default.test')]").isEmpty())
            .andExpect(jsonPath("$.content[?(@.email == 'b1@acme.test')]").isEmpty())
            .andExpect(jsonPath("$.content[?(@.email == 'b2@acme.test')]").isEmpty());
    }

    @Test
    void unknownKeyId_returns401_withProblemJson_andWwwAuthenticateHeader() throws Exception {
        Tenant acme = tenantRepo.save(new Tenant("acme", "Acme Inc"));
        ApiKeyMinter.Result minted = minter.mint(acme, "alice", "ci-bot");

        mockMvc.perform(get("/api/v1/persons")
                .header(HttpHeaders.AUTHORIZATION, authHeader(minted.plaintext())))
            .andExpect(status().isUnauthorized())
            .andExpect(content().contentType("application/problem+json"))
            .andExpect(header().string("WWW-Authenticate", "Bearer realm=\"person-api\", ApiKey"));
    }

    @Test
    void tamperedSecret_returns401() throws Exception {
        Tenant acme = tenantRepo.save(new Tenant("acme", "Acme Inc"));
        ApiKeyMinter.Result minted = minter.mint(acme, "alice", "ci-bot");
        apiKeyRepo.save(minted.entity());

        String[] parts = minted.plaintext().split("_", 3);
        char first = parts[2].charAt(0);
        char tampered = (first == 'A') ? 'B' : 'A';
        String tamperedToken = parts[0] + "_" + parts[1] + "_" + tampered + parts[2].substring(1);

        mockMvc.perform(get("/api/v1/persons")
                .header(HttpHeaders.AUTHORIZATION, authHeader(tamperedToken)))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void revokedKey_returns401() throws Exception {
        Tenant acme = tenantRepo.save(new Tenant("acme", "Acme Inc"));
        ApiKeyMinter.Result minted = minter.mint(acme, "alice", "ci-bot");
        ApiKey entity = minted.entity();
        entity.revoke();
        apiKeyRepo.save(entity);

        mockMvc.perform(get("/api/v1/persons")
                .header(HttpHeaders.AUTHORIZATION, authHeader(minted.plaintext())))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void suspendedTenant_returns401() throws Exception {
        Tenant suspended = new Tenant("suspended-tenant", "Suspended Tenant");
        Field statusField = Tenant.class.getDeclaredField("status");
        statusField.setAccessible(true);
        statusField.set(suspended, TenantStatus.SUSPENDED);
        Tenant saved = tenantRepo.save(suspended);

        ApiKeyMinter.Result minted = minter.mint(saved, "alice", "ci-bot");
        apiKeyRepo.save(minted.entity());

        mockMvc.perform(get("/api/v1/persons")
                .header(HttpHeaders.AUTHORIZATION, authHeader(minted.plaintext())))
            .andExpect(status().isUnauthorized());
    }
}
