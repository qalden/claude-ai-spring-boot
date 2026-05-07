package pl.piomin.services.api.tenancy;

import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import pl.piomin.services.api.entity.Tenant;

import java.lang.reflect.Field;

/**
 * Shared test fixture for tenant setup.
 *
 * - For service unit tests (no DB): use {@link #transientTenantWithId(long)} which creates a
 *   Tenant with its id set reflectively — no persistence needed.
 * - For @DataJpaTest / integration tests: use {@link #persistDefaultTenant(TestEntityManager)}
 *   to persist a real Tenant row and return it.
 */
public final class TenantTestSupport {

    private TenantTestSupport() {}

    /**
     * Returns a transient Tenant instance with id forced to the given value.
     * Use in service unit tests where the repository is mocked and no DB is involved.
     */
    public static Tenant transientTenantWithId(long id) {
        Tenant tenant = new Tenant("default", "Default Tenant");
        try {
            Field idField = Tenant.class.getDeclaredField("id");
            idField.setAccessible(true);
            idField.set(tenant, id);
        } catch (NoSuchFieldException | IllegalAccessException e) {
            throw new RuntimeException("Could not set Tenant id reflectively", e);
        }
        return tenant;
    }

    /**
     * Persists a default Tenant and flushes it so it has a DB-assigned id.
     * Use in @DataJpaTest tests.
     */
    public static Tenant persistDefaultTenant(TestEntityManager entityManager) {
        Tenant tenant = new Tenant("default", "Default Tenant");
        entityManager.persistAndFlush(tenant);
        return tenant;
    }

    /**
     * Returns a MockMvc RequestPostProcessor that stubs a JwtAuthenticationToken with
     * the given subject and tenant slug. Use in {@code @WebMvcTest} and
     * {@code @SpringBootTest(webEnvironment=MOCK)} tests.
     *
     * Example:
     *   mockMvc.perform(get("/persons").with(mintJwtPostProcessor("alice", "default")))
     */
    public static RequestPostProcessor mintJwtPostProcessor(String sub, String tenantSlug) {
        return SecurityMockMvcRequestPostProcessors
            .jwt()
            .jwt(j -> j.subject(sub).claim("tenant", tenantSlug))
            .authorities(new SimpleGrantedAuthority("ROLE_user"));
    }
}
