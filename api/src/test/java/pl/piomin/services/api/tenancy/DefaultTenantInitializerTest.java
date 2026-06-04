package pl.piomin.services.api.tenancy;

import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.repository.TenantRepository;

import java.lang.reflect.Field;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DefaultTenantInitializerTest {

    @Mock
    private TenantRepository tenantRepository;

    @InjectMocks
    private DefaultTenantInitializer initializer;

    @AfterEach
    void clearTenantContext() {
        TenantContextHolder.clear();
    }

    @Test
    void onApplicationReady_activeDefaultTenant_cachesIt() throws Exception {
        Tenant active = TenantTestSupport.transientTenantWithId(1L);
        when(tenantRepository.findBySlug("default")).thenReturn(Optional.of(active));

        initializer.onApplicationReady();

        assertThat(getCachedTenant(initializer)).isSameAs(active);
    }

    @Test
    void onApplicationReady_suspendedDefaultTenant_throwsAndDoesNotCache() throws Exception {
        Tenant suspended = TenantTestSupport.transientSuspendedTenantWithId(1L);
        when(tenantRepository.findBySlug("default")).thenReturn(Optional.of(suspended));

        assertThatThrownBy(() -> initializer.onApplicationReady())
            .isInstanceOf(IllegalStateException.class)
            .hasMessageContaining("not ACTIVE")
            .hasMessageContaining("SUSPENDED");

        assertThat(getCachedTenant(initializer)).isNull();
    }

    @Test
    void onApplicationReady_missingDefaultTenant_throws() {
        when(tenantRepository.findBySlug("default")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> initializer.onApplicationReady())
            .isInstanceOf(IllegalStateException.class)
            .hasMessageContaining("Default tenant not found");
    }

    @Test
    void filter_activeCachedTenant_setsContextAndChains() throws Exception {
        Tenant active = TenantTestSupport.transientTenantWithId(1L);
        when(tenantRepository.findBySlug("default")).thenReturn(Optional.of(active));
        initializer.onApplicationReady();

        AtomicReference<Tenant> seenDuringChain = new AtomicReference<>();
        FilterChain chain = (req, resp) -> seenDuringChain.set(TenantContextHolder.getCurrent());

        MockHttpServletResponse response = new MockHttpServletResponse();
        getFilter(initializer).doFilter(new MockHttpServletRequest("GET", "/persons"), response, chain);

        assertThat(seenDuringChain.get()).isSameAs(active);
        assertThat(response.getStatus()).isEqualTo(200);
        assertThat(TenantContextHolder.getCurrent()).isNull();
    }

    @Test
    void filter_nullCachedTenant_returns503AndDoesNotChain() throws Exception {
        // Pre-ApplicationReady state: cache is null. Filter must fail-fast rather than
        // pass the request through with no tenant context (C2).
        AtomicReference<Boolean> chainInvoked = new AtomicReference<>(false);
        FilterChain chain = (req, resp) -> chainInvoked.set(true);

        MockHttpServletResponse response = new MockHttpServletResponse();
        getFilter(initializer).doFilter(new MockHttpServletRequest("GET", "/persons"), response, chain);

        assertThat(response.getStatus()).isEqualTo(503);
        assertThat(response.getContentType()).contains("application/problem+json");
        assertThat(response.getContentAsString()).contains("Service Unavailable");
        assertThat(chainInvoked.get()).isFalse();
        assertThat(TenantContextHolder.getCurrent()).isNull();
    }

    @Test
    void filter_suspendedCachedTenant_returns503AndDoesNotChain() throws Exception {
        // Force a SUSPENDED tenant past the startup guard to exercise the filter's defensive check.
        Tenant suspended = TenantTestSupport.transientSuspendedTenantWithId(1L);
        setCachedTenant(initializer, suspended);

        AtomicReference<Boolean> chainInvoked = new AtomicReference<>(false);
        FilterChain chain = (req, resp) -> chainInvoked.set(true);

        MockHttpServletResponse response = new MockHttpServletResponse();
        getFilter(initializer).doFilter(new MockHttpServletRequest("GET", "/persons"), response, chain);

        assertThat(response.getStatus()).isEqualTo(503);
        assertThat(response.getContentType()).contains("application/problem+json");
        assertThat(response.getContentAsString()).contains("Service Unavailable");
        assertThat(chainInvoked.get()).isFalse();
        assertThat(TenantContextHolder.getCurrent()).isNull();
    }

    @Test
    void filter_excludedPath_skipsTenantContext() throws Exception {
        Tenant active = TenantTestSupport.transientTenantWithId(1L);
        when(tenantRepository.findBySlug("default")).thenReturn(Optional.of(active));
        initializer.onApplicationReady();

        AtomicReference<Tenant> seenDuringChain = new AtomicReference<>();
        FilterChain chain = (req, resp) -> seenDuringChain.set(TenantContextHolder.getCurrent());

        // MockHttpServletRequest sets requestURI from the constructor but leaves servletPath empty;
        // in a real servlet container servletPath is always set, so we set it explicitly here.
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/actuator/health");
        request.setServletPath("/actuator/health");
        getFilter(initializer).doFilter(request, new MockHttpServletResponse(), chain);

        assertThat(seenDuringChain.get()).isNull();
    }

    private static Filter getFilter(DefaultTenantInitializer initializer) {
        @SuppressWarnings("unchecked")
        FilterRegistrationBean<Filter> registration =
            (FilterRegistrationBean<Filter>) (FilterRegistrationBean<?>) initializer.defaultTenantFilter();
        return registration.getFilter();
    }

    private static Tenant getCachedTenant(DefaultTenantInitializer initializer) throws Exception {
        Field field = DefaultTenantInitializer.class.getDeclaredField("cachedDefaultTenant");
        field.setAccessible(true);
        return (Tenant) field.get(initializer);
    }

    private static void setCachedTenant(DefaultTenantInitializer initializer, Tenant tenant) throws Exception {
        Field field = DefaultTenantInitializer.class.getDeclaredField("cachedDefaultTenant");
        field.setAccessible(true);
        field.set(initializer, tenant);
    }
}
