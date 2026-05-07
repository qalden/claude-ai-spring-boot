package pl.piomin.services.api.controller;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.FilterType;
import org.springframework.context.annotation.Import;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import pl.piomin.services.api.config.ApiSecurityConfig;
import pl.piomin.services.api.service.PersonService;
import pl.piomin.services.api.tenancy.TenantResolutionFilter;
import pl.piomin.services.security.SecurityConfig;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Verifies the actuator security filter chain even before spring-boot-starter-actuator is on the
 * classpath. The key assertion is:
 *
 * - /actuator/health and /actuator/info: unauthenticated requests must NOT return 401 (they are
 *   permitted; the actual response may be 404 or a dispatch-error depending on servlet config).
 * - All other /actuator/** paths: unauthenticated requests must return 401, never a leaky 404.
 *   Authenticated requests without ROLE_admin must return 403.
 */
@WebMvcTest(controllers = PersonController.class,
    excludeFilters = @ComponentScan.Filter(type = FilterType.ASSIGNABLE_TYPE, classes = TenantResolutionFilter.class))
@Import({ApiSecurityConfig.class, SecurityConfig.class})
@TestPropertySource(properties = "spring.security.oauth2.resourceserver.jwt.jwk-set-uri=http://localhost/jwks")
class ActuatorSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private PersonService personService;

    @MockitoBean
    private JwtDecoder jwtDecoder;

    // ---- /actuator/health and /actuator/info — must be publicly accessible (permitAll) ----

    @Test
    void actuatorHealth_unauthenticated_isNotUnauthorized() throws Exception {
        // Security allows this through; actual response may be 404/500 because actuator is not
        // on the classpath — the important assertion is that 401 is NOT returned.
        int status = mockMvc.perform(get("/actuator/health"))
            .andReturn().getResponse().getStatus();
        org.assertj.core.api.Assertions.assertThat(status).isNotEqualTo(401);
    }

    @Test
    void actuatorInfo_unauthenticated_isNotUnauthorized() throws Exception {
        int status = mockMvc.perform(get("/actuator/info"))
            .andReturn().getResponse().getStatus();
        org.assertj.core.api.Assertions.assertThat(status).isNotEqualTo(401);
    }

    // ---- /actuator/metrics — must NOT leak (401 without token) ----

    @Test
    void actuatorMetrics_unauthenticated_returns401() throws Exception {
        mockMvc.perform(get("/actuator/metrics"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void actuatorEnv_unauthenticated_returns401() throws Exception {
        mockMvc.perform(get("/actuator/env"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void actuatorBeans_unauthenticated_returns401() throws Exception {
        mockMvc.perform(get("/actuator/beans"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void actuatorMetrics_withAdminRole_passesSecurityCheck() throws Exception {
        // jwt() post-processor sets authorities directly — use SimpleGrantedAuthority to supply
        // ROLE_admin (bypasses JwtDecoder and KeycloakJwtAuthenticationConverter).
        // The request passes security and resolves to 404/500 (no actuator handler), NOT 401/403.
        int status = mockMvc.perform(get("/actuator/metrics")
                .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_admin"))))
            .andReturn().getResponse().getStatus();
        org.assertj.core.api.Assertions.assertThat(status).isNotIn(401, 403);
    }

    @Test
    void actuatorMetrics_authenticatedWithoutAdminRole_returns403() throws Exception {
        // Regular user (no ROLE_admin) must be forbidden on /actuator/metrics
        mockMvc.perform(get("/actuator/metrics")
                .with(jwt().jwt(j -> j.subject("regular-user"))))
            .andExpect(status().isForbidden());
    }
}
