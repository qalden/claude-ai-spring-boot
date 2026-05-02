package pl.piomin.services.api.tenancy;

import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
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
}
