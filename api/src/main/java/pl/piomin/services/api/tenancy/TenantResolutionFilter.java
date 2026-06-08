package pl.piomin.services.api.tenancy;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.filter.OncePerRequestFilter;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.entity.TenantStatus;

import java.io.IOException;
import java.util.Optional;

public class TenantResolutionFilter extends OncePerRequestFilter {

    public static final String RESOLVED_TENANT_ATTR = "tenant.resolved";
    private static final String[] EXCLUDED_PREFIXES = {
        "/actuator/health", "/actuator/info", "/v3/api-docs", "/swagger-ui"
    };

    private static final Logger log = LoggerFactory.getLogger(TenantResolutionFilter.class);

    private final TenantSlugCache cache;

    public TenantResolutionFilter(TenantSlugCache cache) {
        this.cache = cache;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI();
        if (path == null) return false;
        for (String prefix : EXCLUDED_PREFIXES) {
            if (path.startsWith(prefix)) return true;
        }
        return false;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        String slug;

        Object attr = request.getAttribute(RESOLVED_TENANT_ATTR);
        if (attr instanceof String s && !s.isBlank()) {
            slug = s;
        } else {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (!(auth instanceof JwtAuthenticationToken jwtAuth)) {
                // No JWT auth — let downstream chain return 401 for the auth-required path,
                // or proceed for permitAll paths. Don't impose tenant resolution where it
                // doesn't belong.
                chain.doFilter(request, response);
                return;
            }
            String claim = jwtAuth.getToken().getClaimAsString("tenant");
            if (claim == null || claim.isBlank()) {
                // For development: use "default" tenant if not provided in JWT
                // Production should configure Keycloak protocol mapper to include tenant claim
                slug = "default";
                log.debug("Using default tenant for user: sub={}, iss={}",
                    jwtAuth.getName(), jwtAuth.getToken().getIssuer());
            } else {
                slug = claim;
            }
        }

        Optional<Tenant> tenantOpt = cache.get(slug);
        if (tenantOpt.isEmpty()) {
            log.warn("Unknown tenant slug: claim={}", slug);
            unauthorized(response);
            return;
        }
        Tenant tenant = tenantOpt.get();
        if (tenant.getStatus() != TenantStatus.ACTIVE) {
            log.warn("Tenant not active: slug={}, status={}", slug, tenant.getStatus());
            unauthorized(response);
            return;
        }

        try {
            TenantContextHolder.setCurrent(tenant);
            chain.doFilter(request, response);
        } finally {
            TenantContextHolder.clear();
        }
    }

    private static void unauthorized(HttpServletResponse response) throws IOException {
        response.setStatus(HttpStatus.UNAUTHORIZED.value());
        response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        response.setHeader(HttpHeaders.WWW_AUTHENTICATE, "Bearer realm=\"person-api\", ApiKey");
        response.getWriter().write(
            "{\"type\":\"about:blank\",\"title\":\"Unauthorized\",\"status\":401," +
            "\"detail\":\"Authentication required\"}");
    }
}
