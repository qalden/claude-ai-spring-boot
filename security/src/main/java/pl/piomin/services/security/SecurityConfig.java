package pl.piomin.services.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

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
}
