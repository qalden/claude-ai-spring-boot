package pl.piomin.services.api.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import pl.piomin.services.security.KeycloakJwtAuthenticationConverter;

@Configuration
@EnableWebSecurity
public class ApiSecurityConfig {

    private static final String[] SWAGGER_PATHS = {
        "/swagger-ui/**",
        "/swagger-ui.html",
        "/v3/api-docs",
        "/v3/api-docs/**"
    };

    private final KeycloakJwtAuthenticationConverter jwtAuthenticationConverter;

    public ApiSecurityConfig(KeycloakJwtAuthenticationConverter jwtAuthenticationConverter) {
        this.jwtAuthenticationConverter = jwtAuthenticationConverter;
    }

    /**
     * Swagger / OpenAPI endpoints handled by their own filter chain so they participate in
     * Spring Security (header processing, CSP, etc.) instead of bypassing it via
     * WebSecurityCustomizer.ignoring(). Allowed only outside the prod profile.
     */
    @Bean
    @Order(3)
    @Profile("!prod")
    public SecurityFilterChain swaggerFilterChain(HttpSecurity http) throws Exception {
        http
            .securityMatcher(SWAGGER_PATHS)
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth.anyRequest().permitAll());
        return http.build();
    }

    /**
     * In prod the Swagger paths are explicitly denied at a dedicated chain so the SpringDoc
     * starter can stay on the classpath without being exposed.
     */
    @Bean
    @Order(3)
    @Profile("prod")
    public SecurityFilterChain swaggerDenyFilterChain(HttpSecurity http) throws Exception {
        http
            .securityMatcher(SWAGGER_PATHS)
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth.anyRequest().denyAll());
        return http.build();
    }

    @Bean
    public SecurityFilterChain apiFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
            .oauth2ResourceServer(oauth2 -> oauth2.jwt(j -> j.jwtAuthenticationConverter(jwtAuthenticationConverter)));
        return http.build();
    }
}
