package pl.piomin.services.security;

import jakarta.servlet.FilterChain;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.Optional;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class ApiKeyAuthenticationFilterTest {

    private final ApiKeyAuthenticator authenticator = mock(ApiKeyAuthenticator.class);
    private final ApiKeyAuthenticationFilter filter = new ApiKeyAuthenticationFilter(authenticator);

    @BeforeEach
    void clearSecurity() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void noAuthHeader_passesThrough() throws Exception {
        MockHttpServletRequest req = new MockHttpServletRequest();
        MockHttpServletResponse res = new MockHttpServletResponse();
        FilterChain chain = mock(FilterChain.class);

        filter.doFilter(req, res, chain);

        verify(chain).doFilter(req, res);
        verifyNoInteractions(authenticator);
        assertThat(SecurityContextHolder.getContext().getAuthentication()).isNull();
    }

    @Test
    void bearerScheme_passesThroughUntouched() throws Exception {
        MockHttpServletRequest req = new MockHttpServletRequest();
        req.addHeader("Authorization", "Bearer eyJabc.def.ghi");
        MockHttpServletResponse res = new MockHttpServletResponse();
        FilterChain chain = mock(FilterChain.class);

        filter.doFilter(req, res, chain);

        verify(chain).doFilter(req, res);
        verifyNoInteractions(authenticator);
    }

    @Test
    void apiKeyScheme_validToken_setsSecurityContextAndAttribute() throws Exception {
        when(authenticator.authenticate("pak_kid_secret"))
            .thenReturn(Optional.of(new AuthenticatedApiKey("alice", 1L, "default", Set.of("user"))));
        MockHttpServletRequest req = new MockHttpServletRequest();
        req.addHeader("Authorization", "ApiKey pak_kid_secret");
        MockHttpServletResponse res = new MockHttpServletResponse();
        FilterChain chain = mock(FilterChain.class);

        filter.doFilter(req, res, chain);

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        assertThat(auth).isNotNull();
        assertThat(auth.getName()).isEqualTo("alice");
        assertThat(auth.isAuthenticated()).isTrue();
        assertThat(req.getAttribute("tenant.resolved")).isEqualTo("default");
        verify(chain).doFilter(req, res);
    }

    @Test
    void apiKeyScheme_invalidToken_returns401_doesNotInvokeChain() throws Exception {
        when(authenticator.authenticate(any())).thenReturn(Optional.empty());
        MockHttpServletRequest req = new MockHttpServletRequest();
        req.addHeader("Authorization", "ApiKey pak_bad_token");
        MockHttpServletResponse res = new MockHttpServletResponse();
        FilterChain chain = mock(FilterChain.class);

        filter.doFilter(req, res, chain);

        assertThat(res.getStatus()).isEqualTo(401);
        verify(chain, never()).doFilter(any(), any());
    }

    @Test
    void apiKeyScheme_caseInsensitive() throws Exception {
        when(authenticator.authenticate("pak_kid_secret"))
            .thenReturn(Optional.of(new AuthenticatedApiKey("alice", 1L, "default", Set.of("user"))));
        MockHttpServletRequest req = new MockHttpServletRequest();
        req.addHeader("Authorization", "apikey pak_kid_secret");
        MockHttpServletResponse res = new MockHttpServletResponse();
        FilterChain chain = mock(FilterChain.class);

        filter.doFilter(req, res, chain);

        assertThat(SecurityContextHolder.getContext().getAuthentication()).isNotNull();
    }
}
