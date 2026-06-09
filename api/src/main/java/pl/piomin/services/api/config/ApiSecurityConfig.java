package pl.piomin.services.api.config;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.server.resource.web.authentication.BearerTokenAuthenticationFilter;
import org.springframework.security.web.SecurityFilterChain;
import pl.piomin.services.api.tenancy.TenantResolutionFilter;
import pl.piomin.services.api.tenancy.TenantSlugCache;
import pl.piomin.services.security.ApiKeyAuthenticationFilter;
import pl.piomin.services.security.ApiKeyAuthenticator;
import pl.piomin.services.security.KeycloakJwtAuthenticationConverter;

@Configuration
@EnableWebSecurity
@ConditionalOnProperty(name = "spring.main.web-application-type", havingValue = "servlet", matchIfMissing = true)
public class ApiSecurityConfig {

    private static final String[] SWAGGER_PATHS = {
        "/swagger-ui/**",
        "/swagger-ui.html",
        "/v3/api-docs",
        "/v3/api-docs/**"
    };

    private final KeycloakJwtAuthenticationConverter jwtAuthenticationConverter;
    private final TenantSlugCache tenantSlugCache;
    private final ApiKeyAuthenticator apiKeyAuthenticator;

    public ApiSecurityConfig(KeycloakJwtAuthenticationConverter jwtAuthenticationConverter,
                             TenantSlugCache tenantSlugCache,
                             ApiKeyAuthenticator apiKeyAuthenticator) {
        this.jwtAuthenticationConverter = jwtAuthenticationConverter;
        this.tenantSlugCache = tenantSlugCache;
        this.apiKeyAuthenticator = apiKeyAuthenticator;
    }


    /**
     * Actuator filter chain — present regardless of whether spring-boot-starter-actuator
     * is on the classpath (it simply matches no requests when actuator is absent).
     *
     * /actuator/health and /actuator/info are permitted without auth (load-balancer probes).
     * Every other /actuator/** path requires ROLE_admin or is denied.
     *
     * Order(2) sits above the main API chain (no explicit order = lowest priority).
     *
     * Note: tenant + api-key filters are intentionally NOT wired here. Actuator admin tokens
     * carry no tenant claim, and metrics scrapers use bearer JWTs not API keys.
     */
    @Bean
    @Order(2)
    public SecurityFilterChain actuatorFilterChain(HttpSecurity http) throws Exception {
        http
            .securityMatcher("/actuator/**")
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/actuator/health", "/actuator/info").permitAll()
                .anyRequest().hasRole("admin"))
            .oauth2ResourceServer(oauth2 -> oauth2.jwt(j -> j.jwtAuthenticationConverter(jwtAuthenticationConverter)));
        return http.build();
    }

    /**
     * Swagger / OpenAPI endpoints handled by their own filter chain so they participate in
     * Spring Security (header processing, CSP, etc.) instead of bypassing it via
     * WebSecurityCustomizer.ignoring(). Allowed only outside the prod profile.
     */
    @Bean
    @Order(1)
    public SecurityFilterChain corsFilterChain(HttpSecurity http) throws Exception {
        http
            .securityMatcher(req -> "OPTIONS".equals(req.getMethod()))
            .csrf(AbstractHttpConfigurer::disable)
            .authorizeHttpRequests(auth -> auth.anyRequest().permitAll());
        return http.build();
    }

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
        ApiKeyAuthenticationFilter apiKeyFilter = new ApiKeyAuthenticationFilter(apiKeyAuthenticator);
        TenantResolutionFilter tenantFilter = new TenantResolutionFilter(tenantSlugCache);
        http
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(req -> "OPTIONS".equals(req.getMethod())).permitAll()
                .anyRequest().authenticated())
            .oauth2ResourceServer(oauth2 -> oauth2.jwt(j -> j.jwtAuthenticationConverter(jwtAuthenticationConverter)))
            // ApiKey scheme short-circuits before the Bearer filter sees the request.
            .addFilterBefore(apiKeyFilter, BearerTokenAuthenticationFilter.class)
            // Tenant filter must read the populated SecurityContext for Bearer JWTs.
            .addFilterAfter(tenantFilter, BearerTokenAuthenticationFilter.class);
        return http.build();
    }
}
