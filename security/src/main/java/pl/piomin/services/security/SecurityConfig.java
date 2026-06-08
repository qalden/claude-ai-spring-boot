package pl.piomin.services.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.beans.factory.annotation.Value;

/**
 * Security module bean provider. Exposes a {@link KeycloakJwtAuthenticationConverter} so
 * consumers can wire it into their own {@code SecurityFilterChain}. The chain itself is
 * intentionally NOT defined here — each consuming application must declare its own so
 * it can decide which paths to allow, deny, or authenticate.
 */
@Configuration
public class SecurityConfig {

    @Bean
    public KeycloakJwtAuthenticationConverter keycloakJwtAuthenticationConverter() {
        return new KeycloakJwtAuthenticationConverter();
    }

    /**
     * Custom JWT decoder for Docker environments where API must use host.docker.internal
     * to reach Keycloak, but JWT tokens have localhost as issuer.
     */
    @Bean
    public JwtDecoder jwtDecoder(@Value("${spring.security.oauth2.resourceserver.jwt.issuer-uri}") String issuerUri) {
        return NimbusJwtDecoder.withJwkSetUri(issuerUri + "/.well-known/openid-configuration").build();
    }
}
