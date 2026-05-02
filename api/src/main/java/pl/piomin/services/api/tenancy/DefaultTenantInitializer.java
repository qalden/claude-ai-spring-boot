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
import org.springframework.web.filter.OncePerRequestFilter;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.repository.TenantRepository;

import java.io.IOException;

/**
 * Loads the "default" tenant once on startup (ApplicationReadyEvent) and sets it
 * into TenantContextHolder for every request, clearing it in a finally block.
 *
 * Disabled when spring.flyway.enabled=false (dev profile and tests) so that
 * @WebMvcTest / @DataJpaTest slices never attempt a DB lookup for the default tenant.
 */
@Configuration
@ConditionalOnProperty(name = "spring.flyway.enabled", havingValue = "true", matchIfMissing = true)
public class DefaultTenantInitializer {

    private static final Logger log = LoggerFactory.getLogger(DefaultTenantInitializer.class);

    private final TenantRepository tenantRepository;
    private volatile Tenant cachedDefaultTenant;

    public DefaultTenantInitializer(TenantRepository tenantRepository) {
        this.tenantRepository = tenantRepository;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void onApplicationReady() {
        cachedDefaultTenant = tenantRepository.findBySlug("default")
            .orElseThrow(() -> new IllegalStateException(
                "Default tenant not found — ensure V2 migration has run"));
        log.info("Default tenant loaded: id={}, slug={}", cachedDefaultTenant.getId(), cachedDefaultTenant.getSlug());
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
            String path = request.getRequestURI();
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
                if (tenant != null) {
                    TenantContextHolder.setCurrent(tenant);
                }
                chain.doFilter(request, response);
            } finally {
                TenantContextHolder.clear();
            }
        }
    }
}
