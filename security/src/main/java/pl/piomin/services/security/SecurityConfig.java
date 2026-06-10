package pl.piomin.services.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;

/**
 * Security module bean provider. Exposes a {@link KeycloakJwtAuthenticationConverter} so
 * consumers can wire it into their own {@code SecurityFilterChain}. The chain itself is
 * intentionally NOT defined here — each consuming application must declare its own so
 * it can decide which paths to allow, deny, or authenticate.
 */
@Configuration
public class SecurityConfig {

    /**
     * JWK Set URI (preferred). When set, no OIDC discovery network call is made at startup.
     * Tests always set this so they can run without a live Keycloak.
     */
    @Value("${spring.security.oauth2.resourceserver.jwt.jwk-set-uri:}")
    private String jwkSetUri;

    /**
     * Issuer URI (fallback). Used for OIDC discovery when jwk-set-uri is absent.
     * Also used to configure the issuer validator when present.
     */
    @Value("${spring.security.oauth2.resourceserver.jwt.issuer-uri:}")
    private String issuerUri;

    @Bean
    public KeycloakJwtAuthenticationConverter keycloakJwtAuthenticationConverter() {
        return new KeycloakJwtAuthenticationConverter();
    }

    /**
     * JWT decoder configured from either {@code jwk-set-uri} (preferred, no OIDC discovery
     * network call) or {@code issuer-uri} (OIDC discovery, requires Keycloak reachable at
     * startup). Tests set {@code jwk-set-uri} so no network call is made.
     *
     * <p>Tokens missing the expected {@code aud} claim are rejected with a 401.
     */
    @Bean
    public JwtDecoder jwtDecoder() {
        NimbusJwtDecoder decoder;
        if (jwkSetUri != null && !jwkSetUri.isBlank()) {
            decoder = NimbusJwtDecoder.withJwkSetUri(jwkSetUri).build();
        } else if (issuerUri != null && !issuerUri.isBlank()) {
            decoder = NimbusJwtDecoder.withIssuerLocation(issuerUri).build();
        } else {
            throw new IllegalStateException(
                "Either spring.security.oauth2.resourceserver.jwt.jwk-set-uri " +
                "or spring.security.oauth2.resourceserver.jwt.issuer-uri must be configured");
        }

        OAuth2TokenValidator<Jwt> validators;
        if (issuerUri != null && !issuerUri.isBlank()) {
            validators = new DelegatingOAuth2TokenValidator<>(
                JwtValidators.createDefaultWithIssuer(issuerUri), new JwtAudienceValidator());
        } else {
            validators = new DelegatingOAuth2TokenValidator<>(
                JwtValidators.createDefault(), new JwtAudienceValidator());
        }
        decoder.setJwtValidator(validators);
        return decoder;
    }
}
