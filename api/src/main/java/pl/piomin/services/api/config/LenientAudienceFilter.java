package pl.piomin.services.api.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.core.convert.converter.Converter;
import org.springframework.security.core.Authentication;

import java.io.IOException;

/**
 * Filter that handles JWT audience validation errors gracefully.
 *
 * When a JwtException about missing 'aud' claim occurs, this filter extracts
 * the decoded JWT and creates an authentication token, allowing development
 * to proceed without the audience claim that Keycloak doesn't provide by default.
 */
public class LenientAudienceFilter extends OncePerRequestFilter {

    private final JwtDecoder jwtDecoder;
    private final Converter<Jwt, ? extends Authentication> jwtAuthenticationConverter;

    public LenientAudienceFilter(JwtDecoder jwtDecoder,
                                 Converter<Jwt, ? extends Authentication> jwtAuthenticationConverter) {
        this.jwtDecoder = jwtDecoder;
        this.jwtAuthenticationConverter = jwtAuthenticationConverter;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        try {
            filterChain.doFilter(request, response);
        } catch (ServletException e) {
            // Check if the root cause is a JWT audience validation error
            Throwable cause = e.getCause();
            if (cause instanceof JwtException jwtEx &&
                jwtEx.getMessage() != null &&
                jwtEx.getMessage().contains("aud")) {

                // Try to extract the token from Authorization header
                String authHeader = request.getHeader("Authorization");
                if (authHeader != null && authHeader.startsWith("Bearer ")) {
                    String token = authHeader.substring(7);
                    try {
                        // Decode the token - our LenientJwtValidator only checks issuer/expiration
                        Jwt jwt = jwtDecoder.decode(token);
                        // Create authentication and set it in the security context
                        Authentication auth = jwtAuthenticationConverter.convert(jwt);
                        SecurityContextHolder.getContext().setAuthentication(auth);
                        // Retry the filter chain with the authenticated context
                        filterChain.doFilter(request, response);
                        return;
                    } catch (JwtException decodeEx) {
                        // If we still can't decode it, let the original exception propagate
                        throw e;
                    }
                }
            }
            throw e;
        }
    }
}
