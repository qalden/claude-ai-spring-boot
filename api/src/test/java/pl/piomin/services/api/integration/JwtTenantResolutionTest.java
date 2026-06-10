package pl.piomin.services.api.integration;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import pl.piomin.services.api.entity.Person;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.entity.TenantStatus;
import pl.piomin.services.api.repository.PersonRepository;
import pl.piomin.services.api.repository.TenantRepository;
import pl.piomin.services.api.tenancy.TenantContextHolder;
import pl.piomin.services.api.tenancy.TenantSlugCache;

import java.lang.reflect.Field;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static pl.piomin.services.api.tenancy.TenantTestSupport.mintJwtPostProcessor;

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
class JwtTenantResolutionTest {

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
    private TenantSlugCache tenantSlugCache;

    @MockitoBean
    private JwtDecoder jwtDecoder;

    @BeforeEach
    void cleanState() {
        personRepo.deleteAll();
        tenantRepo.findAll().stream()
            .filter(t -> !"default".equals(t.getSlug()))
            .forEach(tenantRepo::delete);
        TenantContextHolder.clear();
    }

    @AfterEach
    void teardown() {
        personRepo.deleteAll();
        tenantRepo.findAll().stream()
            .filter(t -> !"default".equals(t.getSlug()))
            .forEach(tenantRepo::delete);
        tenantSlugCache.invalidate("acme");
        tenantSlugCache.invalidate("no-such-tenant");
        tenantSlugCache.invalidate("suspended-tenant");
        TenantContextHolder.clear();
    }

    @Test
    void getPersons_withDefaultTenantClaim_returnsOnlyOwnTenantPersons() throws Exception {
        Tenant defaultTenant = tenantRepo.findBySlug("default").orElseThrow();
        Tenant acme = tenantRepo.save(new Tenant("acme", "Acme Inc"));

        personRepo.save(new Person(defaultTenant, "alice", "Ada", "Lovelace", "ada@default.test"));
        personRepo.save(new Person(defaultTenant, "alice", "Grace", "Hopper", "grace@default.test"));

        personRepo.save(new Person(acme, "alice", "Acme1", "User", "u1@acme.test"));
        personRepo.save(new Person(acme, "alice", "Acme2", "User", "u2@acme.test"));
        personRepo.save(new Person(acme, "alice", "Acme3", "User", "u3@acme.test"));

        mockMvc.perform(get("/api/v1/persons").param("size", "100")
                .with(mintJwtPostProcessor("alice", "default")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content.length()").value(2))
            .andExpect(jsonPath("$.totalElements").value(2))
            .andExpect(jsonPath("$.content[?(@.email == 'u1@acme.test')]").isEmpty())
            .andExpect(jsonPath("$.content[?(@.email == 'u2@acme.test')]").isEmpty())
            .andExpect(jsonPath("$.content[?(@.email == 'u3@acme.test')]").isEmpty());

        // Same owner, different tenant claim — proves the JWT claim drives resolution,
        // not a hardcoded default. Without this second request, a filter that always
        // resolved to `default` would pass test 1.
        mockMvc.perform(get("/api/v1/persons").param("size", "100")
                .with(mintJwtPostProcessor("alice", "acme")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content.length()").value(3))
            .andExpect(jsonPath("$.totalElements").value(3))
            .andExpect(jsonPath("$.content[?(@.email == 'ada@default.test')]").isEmpty())
            .andExpect(jsonPath("$.content[?(@.email == 'grace@default.test')]").isEmpty());
    }

    @Test
    void request_withMissingTenantClaim_returns401() throws Exception {
        mockMvc.perform(get("/api/v1/persons")
                .with(SecurityMockMvcRequestPostProcessors
                    .jwt()
                    .jwt(j -> j.subject("alice"))
                    .authorities(new SimpleGrantedAuthority("ROLE_user"))))
            .andExpect(status().isUnauthorized())
            .andExpect(content().contentType("application/problem+json"))
            .andExpect(header().string("WWW-Authenticate", "Bearer realm=\"person-api\", ApiKey"));
    }

    @Test
    void request_withUnknownTenantSlug_returns401() throws Exception {
        mockMvc.perform(get("/api/v1/persons")
                .with(mintJwtPostProcessor("alice", "no-such-tenant")))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void request_withSuspendedTenant_returns401() throws Exception {
        Tenant suspended = new Tenant("suspended-tenant", "Suspended Tenant");
        Field statusField = Tenant.class.getDeclaredField("status");
        statusField.setAccessible(true);
        statusField.set(suspended, TenantStatus.SUSPENDED);
        tenantRepo.save(suspended);

        mockMvc.perform(get("/api/v1/persons")
                .with(mintJwtPostProcessor("alice", "suspended-tenant")))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void request_withValidTenantClaim_proceedsAndClearsTenantContextAfter() throws Exception {
        Tenant defaultTenant = tenantRepo.findBySlug("default").orElseThrow();
        personRepo.save(new Person(defaultTenant, "bob", "Bob", "Builder", "bob@default.test"));

        mockMvc.perform(get("/api/v1/persons")
                .with(mintJwtPostProcessor("bob", "default")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content.length()").value(1))
            .andExpect(jsonPath("$.totalElements").value(1));

        assertThat(TenantContextHolder.getCurrent()).isNull();
    }
}
