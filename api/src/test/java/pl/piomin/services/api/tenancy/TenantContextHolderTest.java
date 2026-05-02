package pl.piomin.services.api.tenancy;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import pl.piomin.services.api.entity.Tenant;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

class TenantContextHolderTest {

    @AfterEach
    void clear() {
        TenantContextHolder.clear();
    }

    @Test
    void getCurrent_nothingSet_returnsNull() {
        assertThat(TenantContextHolder.getCurrent()).isNull();
    }

    @Test
    void setCurrent_thenGetCurrent_returnsSameTenant() {
        Tenant tenant = TenantTestSupport.transientTenantWithId(1L);
        TenantContextHolder.setCurrent(tenant);
        assertThat(TenantContextHolder.getCurrent()).isSameAs(tenant);
    }

    @Test
    void clear_afterSet_returnsNull() {
        TenantContextHolder.setCurrent(TenantTestSupport.transientTenantWithId(1L));
        TenantContextHolder.clear();
        assertThat(TenantContextHolder.getCurrent()).isNull();
    }

    @Test
    void getCurrentOrThrow_nothingSet_throwsIllegalStateException() {
        assertThrows(IllegalStateException.class, TenantContextHolder::getCurrentOrThrow);
    }

    @Test
    void getCurrentOrThrow_whenSet_returnsTenant() {
        Tenant tenant = TenantTestSupport.transientTenantWithId(42L);
        TenantContextHolder.setCurrent(tenant);
        assertThat(TenantContextHolder.getCurrentOrThrow()).isSameAs(tenant);
    }

    @Test
    void threadLocalIsolation_differentThreadsSeeDifferentTenants() throws InterruptedException {
        Tenant mainTenant = TenantTestSupport.transientTenantWithId(1L);
        TenantContextHolder.setCurrent(mainTenant);

        AtomicReference<Tenant> threadTenant = new AtomicReference<>();
        CountDownLatch latch = new CountDownLatch(1);

        Thread t = new Thread(() -> {
            // Other thread has a clean context — nothing set
            threadTenant.set(TenantContextHolder.getCurrent());
            latch.countDown();
        });
        t.start();
        latch.await();

        // Main thread still sees its own tenant
        assertThat(TenantContextHolder.getCurrent()).isSameAs(mainTenant);
        // Other thread saw null (ThreadLocal isolation)
        assertThat(threadTenant.get()).isNull();
    }

    @Test
    void setCurrent_replacesTenantInSameThread() {
        Tenant first = TenantTestSupport.transientTenantWithId(1L);
        Tenant second = TenantTestSupport.transientTenantWithId(2L);

        TenantContextHolder.setCurrent(first);
        TenantContextHolder.setCurrent(second);

        assertThat(TenantContextHolder.getCurrent()).isSameAs(second);
    }
}
