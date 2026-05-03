package pl.piomin.services.api.tenancy;

import jakarta.servlet.FilterChain;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.entity.TenantStatus;

import java.lang.reflect.Field;
import java.time.Instant;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;
import static pl.piomin.services.api.tenancy.TenantTestSupport.transientTenantWithId;

class TenantResolutionFilterTest {

    private final TenantSlugCache cache = mock(TenantSlugCache.class);
    private final TenantResolutionFilter filter = new TenantResolutionFilter(cache);

    @AfterEach
    void cleanup() {
        TenantContextHolder.clear();
        SecurityContextHolder.clearContext();
    }

    @Test
    void requestAttribute_set_bypassesJwtClaim_andLoadsTenant() throws Exception {
        Tenant t = transientTenantWithId(1L);
        when(cache.get("default")).thenReturn(Optional.of(t));
        MockHttpServletRequest req = new MockHttpServletRequest();
        req.setAttribute("tenant.resolved", "default");
        FilterChain chain = (request, response) ->
            assertThat(TenantContextHolder.getCurrent()).isEqualTo(t);

        filter.doFilter(req, new MockHttpServletResponse(), chain);

        assertThat(TenantContextHolder.getCurrent()).isNull();
    }

    @Test
    void jwt_withTenantClaim_resolvesAndSets() throws Exception {
        Tenant t = transientTenantWithId(2L);
        when(cache.get("acme")).thenReturn(Optional.of(t));
        SecurityContextHolder.getContext().setAuthentication(jwtAuth("acme"));
        MockHttpServletRequest req = new MockHttpServletRequest();
        FilterChain chain = (request, response) ->
            assertThat(TenantContextHolder.getCurrent()).isEqualTo(t);

        filter.doFilter(req, new MockHttpServletResponse(), chain);
    }

    @Test
    void jwt_missingTenantClaim_returns401() throws Exception {
        SecurityContextHolder.getContext().setAuthentication(jwtAuth(null));
        MockHttpServletRequest req = new MockHttpServletRequest();
        MockHttpServletResponse res = new MockHttpServletResponse();
        FilterChain chain = mock(FilterChain.class);

        filter.doFilter(req, res, chain);

        assertThat(res.getStatus()).isEqualTo(401);
        verify(chain, never()).doFilter(any(), any());
    }

    @Test
    void jwt_unknownSlug_returns401() throws Exception {
        when(cache.get("ghost")).thenReturn(Optional.empty());
        SecurityContextHolder.getContext().setAuthentication(jwtAuth("ghost"));
        MockHttpServletRequest req = new MockHttpServletRequest();
        MockHttpServletResponse res = new MockHttpServletResponse();

        filter.doFilter(req, res, mock(FilterChain.class));

        assertThat(res.getStatus()).isEqualTo(401);
    }

    @Test
    void jwt_suspendedTenant_returns401() throws Exception {
        Tenant suspended = transientTenantWithId(3L);
        Field f = Tenant.class.getDeclaredField("status");
        f.setAccessible(true);
        f.set(suspended, TenantStatus.SUSPENDED);
        when(cache.get("frozen")).thenReturn(Optional.of(suspended));
        SecurityContextHolder.getContext().setAuthentication(jwtAuth("frozen"));
        MockHttpServletRequest req = new MockHttpServletRequest();
        MockHttpServletResponse res = new MockHttpServletResponse();

        filter.doFilter(req, res, mock(FilterChain.class));

        assertThat(res.getStatus()).isEqualTo(401);
    }

    @Test
    void skipsActuatorHealthAndOpenApiPaths() throws Exception {
        for (String path : new String[]{"/actuator/health", "/actuator/info",
                                        "/v3/api-docs", "/swagger-ui/index.html"}) {
            MockHttpServletRequest req = new MockHttpServletRequest();
            req.setRequestURI(path);
            FilterChain chain = mock(FilterChain.class);

            filter.doFilter(req, new MockHttpServletResponse(), chain);

            verify(chain).doFilter(eq(req), any());
            verifyNoInteractions(cache);
            reset(cache);
        }
    }

    private static JwtAuthenticationToken jwtAuth(String tenantSlug) {
        Jwt.Builder b = Jwt.withTokenValue("t")
            .header("alg", "RS256")
            .issuedAt(Instant.now()).expiresAt(Instant.now().plusSeconds(60))
            .subject("alice");
        if (tenantSlug != null) b.claim("tenant", tenantSlug);
        return new JwtAuthenticationToken(b.build());
    }
}
