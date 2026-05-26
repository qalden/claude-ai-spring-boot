package pl.piomin.services.api.tenancy;

import pl.piomin.services.api.entity.Tenant;

/**
 * ThreadLocal-based tenant context holder for request-scoped tenant resolution.
 *
 * THREAD SAFETY: Safe for synchronous request handling and servlet threads.
 * NOT SAFE for async execution (@Async, CompletableFuture, parallel streams).
 *
 * If async work is added in the future:
 * - Consider using Spring's inheritance of thread-local values for @Async
 * - Or implement MutableObject propagation for CompletableFuture
 * - Or use structured concurrency patterns to explicitly pass context
 *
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
