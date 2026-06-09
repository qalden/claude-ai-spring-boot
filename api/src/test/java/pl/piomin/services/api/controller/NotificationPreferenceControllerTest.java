package pl.piomin.services.api.controller;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import pl.piomin.services.api.config.ApiSecurityConfig;
import pl.piomin.services.api.config.WebMvcConfig;
import pl.piomin.services.api.dto.NotificationPreferenceResponse;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.service.NotificationPreferenceService;
import pl.piomin.services.api.tenancy.TenantContextHolder;
import pl.piomin.services.api.tenancy.TenantSlugCache;
import pl.piomin.services.api.tenancy.TenantTestSupport;
import pl.piomin.services.security.ApiKeyAuthenticator;
import pl.piomin.services.security.SecurityConfig;

import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(NotificationPreferenceController.class)
@Import({ApiSecurityConfig.class, SecurityConfig.class, WebMvcConfig.class})
@TestPropertySource(properties = "spring.security.oauth2.resourceserver.jwt.jwk-set-uri=http://localhost/jwks")
class NotificationPreferenceControllerTest {

    private static final String SUBJECT_U1 = "u1";

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private NotificationPreferenceService prefService;

    @MockitoBean
    private JwtDecoder jwtDecoder;

    @MockitoBean
    private TenantSlugCache tenantSlugCache;

    @MockitoBean
    private ApiKeyAuthenticator apiKeyAuthenticator;

    private Tenant tenant;

    @BeforeEach
    void setUpTenant() {
        tenant = TenantTestSupport.transientTenantWithId(1L);
        when(tenantSlugCache.get("default")).thenReturn(Optional.of(tenant));
    }

    @AfterEach
    void clearTenant() {
        TenantContextHolder.clear();
    }

    private static org.springframework.test.web.servlet.request.RequestPostProcessor jwtAs(String subject) {
        return TenantTestSupport.mintJwtPostProcessor(subject, "default");
    }

    @Test
    void getPreferences_returns200() throws Exception {
        when(prefService.get(any(), any())).thenReturn(
            new NotificationPreferenceResponse("default", "default", "chime", "alarm"));
        mockMvc.perform(get("/api/v1/preferences/notifications")
                .with(jwtAs(SUBJECT_U1)))
               .andExpect(status().isOk())
               .andExpect(jsonPath("$.defaultSound").value("default"));
    }

    @Test
    void updatePreferences_returns200() throws Exception {
        String body = """
            {"defaultSound":"default","soundLow":"default","soundMedium":"chime","soundHigh":"alarm"}
            """;
        when(prefService.upsert(any(), any(), any())).thenReturn(
            new NotificationPreferenceResponse("default", "default", "chime", "alarm"));
        mockMvc.perform(put("/api/v1/preferences/notifications")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body)
                .with(jwtAs(SUBJECT_U1)))
               .andExpect(status().isOk())
               .andExpect(jsonPath("$.soundMedium").value("chime"));
    }

    @Test
    void getPreferences_unauthenticated_returns401() throws Exception {
        mockMvc.perform(get("/api/v1/preferences/notifications"))
               .andExpect(status().isUnauthorized());
    }

    @Test
    void updatePreferences_unauthenticated_returns401() throws Exception {
        String body = """
            {"defaultSound":"default","soundLow":"default","soundMedium":"chime","soundHigh":"alarm"}
            """;
        mockMvc.perform(put("/api/v1/preferences/notifications")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
               .andExpect(status().isUnauthorized());
    }
}
