package pl.piomin.services.api.tenancy;

import pl.piomin.services.api.entity.Tenant;

/**
 * ThreadLocal-backed holder for the current request's tenant context.
 * Modelled on Spring Security's SecurityContextHolder.
 * Must be cleared (via {@link #clear()}) after each request to prevent thread-pool leaks.
 */
public final class TenantContextHolder {

    private static final ThreadLocal<Tenant> HOLDER = new ThreadLocal<>();

    private TenantContextHolder() {}

    public static void setCurrent(Tenant tenant) {
        HOLDER.set(tenant);
    }

    public static Tenant getCurrent() {
        return HOLDER.get();
    }

    public static Tenant getCurrentOrThrow() {
        Tenant tenant = HOLDER.get();
        if (tenant == null) {
            throw new IllegalStateException("No tenant in context — ensure DefaultTenantInitializer filter ran");
        }
        return tenant;
    }

    public static void clear() {
        HOLDER.remove();
    }
}
