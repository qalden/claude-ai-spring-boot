package pl.piomin.services.api.tenancy;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.event.EventListener;
import org.springframework.core.Ordered;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.filter.OncePerRequestFilter;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.entity.TenantStatus;
import pl.piomin.services.api.repository.TenantRepository;

import java.io.IOException;

/**
 * Loads the "default" tenant once on startup (ApplicationReadyEvent) and sets it
 * into TenantContextHolder for every request, clearing it in a finally block.
 *
 * Disabled when app.tenancy.default-tenant.enabled=false. The test application.yml
 * sets this to false so that @WebMvcTest / @DataJpaTest slices never attempt a DB
 * lookup for the default tenant. The dev profile does NOT disable this — instead
 * DevTenantSeeder seeds the default tenant before this initializer's event fires.
 */
@Configuration
@ConditionalOnProperty(name = "app.tenancy.default-tenant.enabled", havingValue = "true", matchIfMissing = true)
public class DefaultTenantInitializer {

    private static final Logger log = LoggerFactory.getLogger(DefaultTenantInitializer.class);

    private final TenantRepository tenantRepository;
    private volatile Tenant cachedDefaultTenant;

    public DefaultTenantInitializer(TenantRepository tenantRepository) {
        this.tenantRepository = tenantRepository;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void onApplicationReady() {
        Tenant tenant = tenantRepository.findBySlug("default")
            .orElseThrow(() -> new IllegalStateException(
                "Default tenant not found — ensure V2 migration has run"));
        if (tenant.getStatus() != TenantStatus.ACTIVE) {
            throw new IllegalStateException(
                "Default tenant is not ACTIVE (status=" + tenant.getStatus() + ") — refusing to start");
        }
        cachedDefaultTenant = tenant;
        log.info("Default tenant loaded: id={}, slug={}", tenant.getId(), tenant.getSlug());
    }

    @Bean
    public FilterRegistrationBean<TenantFilter> defaultTenantFilter() {
        FilterRegistrationBean<TenantFilter> registration = new FilterRegistrationBean<>(new TenantFilter());
        registration.addUrlPatterns("/*");
        registration.setOrder(Ordered.HIGHEST_PRECEDENCE + 10);
        return registration;
    }

    class TenantFilter extends OncePerRequestFilter {

        private static final String[] EXCLUDED_PREFIXES = {
            "/actuator/health", "/actuator/info", "/v3/api-docs", "/swagger-ui"
        };

        @Override
        protected boolean shouldNotFilter(HttpServletRequest request) {
            // getServletPath() returns the path after context-path stripping, which is what
            // Spring MVC pattern matching uses. getRequestURI() includes the context-path and
            // can also be URL-encoded, both of which break prefix matching for deployed apps.
            String path = request.getServletPath();
            for (String prefix : EXCLUDED_PREFIXES) {
                if (path.startsWith(prefix)) {
                    return true;
                }
            }
            return false;
        }

        @Override
        protected void doFilterInternal(HttpServletRequest request,
                                        HttpServletResponse response,
                                        FilterChain chain) throws ServletException, IOException {
            try {
                Tenant tenant = cachedDefaultTenant;
                // Fail-fast: a missing or non-ACTIVE cached tenant means downstream code would run
                // without isolation, so refuse the request rather than silently passing through.
                // Startup throws on missing/non-ACTIVE default tenant (see onApplicationReady), so
                // this branch is normally unreachable — defence-in-depth against pre-ready requests
                // or any future cache-refresh path that could land an invalid tenant here.
                if (tenant == null || tenant.getStatus() != TenantStatus.ACTIVE) {
                    writeServiceUnavailable(response);
                    return;
                }
                TenantContextHolder.setCurrent(tenant);
                chain.doFilter(request, response);
            } finally {
                TenantContextHolder.clear();
            }
        }

        private void writeServiceUnavailable(HttpServletResponse response) throws IOException {
            response.setStatus(HttpStatus.SERVICE_UNAVAILABLE.value());
            response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
            response.getWriter().write(
                "{\"type\":\"about:blank\",\"title\":\"Service Unavailable\",\"status\":503}");
        }
    }
}
