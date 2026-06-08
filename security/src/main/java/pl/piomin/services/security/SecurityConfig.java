package pl.piomin.services.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtValidators;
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
     * Custom JWT decoder that fetches JWKS from the correct endpoint.
     * Spring Security automatically discovers the jwks_uri from the OpenID configuration.
     * Uses a lenient validator that doesn't require 'aud' claim.
     */
    @Bean
    public JwtDecoder jwtDecoder(@Value("${spring.security.oauth2.resourceserver.jwt.issuer-uri}") String issuerUri) {
        NimbusJwtDecoder decoder = NimbusJwtDecoder.withIssuerLocation(issuerUri).build();
        // Use a validator that doesn't enforce 'aud' claim - tokens without 'aud' will be accepted
        decoder.setJwtValidator(JwtValidators.createDefaultWithIssuer(issuerUri));
        return decoder;
    }
}
