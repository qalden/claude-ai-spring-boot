package pl.piomin.services.api.tenancy;

import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.entity.TenantStatus;

import java.lang.reflect.Field;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;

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
     * Returns a transient Tenant with id forced and status forced to SUSPENDED. Used to
     * exercise the C5 enforcement paths without exposing a domain mutation that has no
     * production caller yet.
     */
    public static Tenant transientSuspendedTenantWithId(long id) {
        Tenant tenant = transientTenantWithId(id);
        try {
            Field statusField = Tenant.class.getDeclaredField("status");
            statusField.setAccessible(true);
            statusField.set(tenant, TenantStatus.SUSPENDED);
        } catch (NoSuchFieldException | IllegalAccessException e) {
            throw new RuntimeException("Could not set Tenant status reflectively", e);
        }
        return tenant;
    }

    /**
     * Returns a Spring Security JWT request post-processor for test requests.
     * Use in MockMvc test assertions to authenticate requests with a JWT token.
     *
     * @param subject the JWT subject (typically a user ID)
     * @param tenant the tenant slug
     * @return a RequestPostProcessor that adds JWT authentication headers
     */
    public static RequestPostProcessor mintJwtPostProcessor(String subject, String tenant) {
        return jwt().jwt(j -> j.subject(subject).claim("tenant", tenant));
    }
}
