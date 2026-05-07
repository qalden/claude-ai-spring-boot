package pl.piomin.services.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Handles {@code Authorization: ApiKey <token>}. Runs before BearerTokenAuthenticationFilter.
 *
 * Behavior:
 * - No Authorization header, or scheme != "ApiKey": passes through unchanged.
 * - Scheme == "ApiKey" and token resolves: SecurityContext populated, request attribute
 *   {@code tenant.resolved} set to the key's tenant slug, then chain proceeds.
 * - Scheme == "ApiKey" and token does NOT resolve: 401 RFC-7807, chain NOT invoked.
 *
 * The filter never falls through to the JWT filter on a malformed/invalid ApiKey scheme —
 * an explicit failure is preferred to silent re-interpretation.
 */
public class ApiKeyAuthenticationFilter extends OncePerRequestFilter {

    public static final String RESOLVED_TENANT_ATTR = "tenant.resolved";
    private static final String SCHEME = "ApiKey";

    private static final Logger log = LoggerFactory.getLogger(ApiKeyAuthenticationFilter.class);

    private final ApiKeyAuthenticator authenticator;

    public ApiKeyAuthenticationFilter(ApiKeyAuthenticator authenticator) {
        this.authenticator = authenticator;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header == null) { chain.doFilter(request, response); return; }

        int sp = header.indexOf(' ');
        if (sp < 0) { chain.doFilter(request, response); return; }
        String scheme = header.substring(0, sp);
        if (!SCHEME.equalsIgnoreCase(scheme)) { chain.doFilter(request, response); return; }

        String token = header.substring(sp + 1).trim();
        Optional<AuthenticatedApiKey> result = authenticator.authenticate(token);
        if (result.isEmpty()) {
            unauthorized(response);
            return;
        }
        AuthenticatedApiKey ak = result.get();
        ApiKeyAuthenticationToken auth = new ApiKeyAuthenticationToken(ak);
        SecurityContextHolder.getContext().setAuthentication(auth);
        request.setAttribute(RESOLVED_TENANT_ATTR, ak.tenantSlug());
        chain.doFilter(request, response);
    }

    private static void unauthorized(HttpServletResponse response) throws IOException {
        response.setStatus(HttpStatus.UNAUTHORIZED.value());
        response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        response.setHeader(HttpHeaders.WWW_AUTHENTICATE, "Bearer realm=\"person-api\", ApiKey");
        response.getWriter().write(
            "{\"type\":\"about:blank\",\"title\":\"Unauthorized\",\"status\":401," +
            "\"detail\":\"Authentication required\"}");
    }

    /** Authentication token produced when an ApiKey resolves successfully. */
    public static final class ApiKeyAuthenticationToken extends AbstractAuthenticationToken {
        private final AuthenticatedApiKey key;

        public ApiKeyAuthenticationToken(AuthenticatedApiKey key) {
            super(key.roles().stream()
                .map(r -> "ROLE_" + r)
                .map(SimpleGrantedAuthority::new)
                .collect(Collectors.toUnmodifiableSet()));
            this.key = key;
            setAuthenticated(true);
        }

        @Override public Object getCredentials() { return ""; }
        @Override public Object getPrincipal() { return key.ownerSubject(); }
        public AuthenticatedApiKey getApiKey() { return key; }
        @Override public String getName() { return key.ownerSubject(); }
    }
}
