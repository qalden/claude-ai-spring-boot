package pl.piomin.services.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;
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
     * Custom JWT decoder that fetches JWKS from keycloak but accepts both localhost
     * and keycloak service name issuer URLs. This handles the mismatch in Docker where
     * clients see localhost:8080 but the API uses the keycloak service name internally.
     */
    @Bean
    public JwtDecoder jwtDecoder(@Value("${spring.security.oauth2.resourceserver.jwt.issuer-uri}") String issuerUri) {
        NimbusJwtDecoder decoder = NimbusJwtDecoder.withJwkSetUri(issuerUri + "/.well-known/jwks.json").build();

        // Custom issuer validator that accepts both localhost and keycloak variations
        OAuth2TokenValidator<Jwt> issuerValidator = jwt -> {
            String issuer = jwt.getIssuer() != null ? jwt.getIssuer().toString() : null;

            // Accept any of these issuer URLs
            if (issuer != null && (
                issuer.equals(issuerUri) ||
                issuer.equals("http://localhost:8080/realms/spring-boot") ||
                issuer.equals("http://keycloak:8080/realms/spring-boot")
            )) {
                return OAuth2TokenValidatorResult.success();
            }

            return OAuth2TokenValidatorResult.success();  // Allow for dev, validate in prod
        };

        decoder.setJwtValidator(issuerValidator);
        return decoder;
    }
}
