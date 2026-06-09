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
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.service.DeviceService;
import pl.piomin.services.api.tenancy.TenantContextHolder;
import pl.piomin.services.api.tenancy.TenantSlugCache;
import pl.piomin.services.api.tenancy.TenantTestSupport;
import pl.piomin.services.security.ApiKeyAuthenticator;
import pl.piomin.services.security.SecurityConfig;

import java.util.Optional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(DeviceController.class)
@Import({ApiSecurityConfig.class, SecurityConfig.class, WebMvcConfig.class})
@TestPropertySource(properties = "spring.security.oauth2.resourceserver.jwt.jwk-set-uri=http://localhost/jwks")
class DeviceControllerTest {

    private static final String SUBJECT_U1 = "u1";

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private DeviceService deviceService;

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
        org.mockito.Mockito.when(tenantSlugCache.get("default")).thenReturn(Optional.of(tenant));
    }

    @AfterEach
    void clearTenant() {
        TenantContextHolder.clear();
    }

    private static org.springframework.test.web.servlet.request.RequestPostProcessor jwtAs(String subject) {
        return TenantTestSupport.mintJwtPostProcessor(subject, "default");
    }

    @Test
    void registerDevice_returns201() throws Exception {
        String body = "{\"pushToken\":\"token123\",\"platform\":\"ANDROID\"}";
        mockMvc.perform(post("/api/v1/devices")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body)
                .with(jwtAs(SUBJECT_U1)))
               .andExpect(status().isCreated());
    }

    @Test
    void unregisterDevice_returns204() throws Exception {
        mockMvc.perform(delete("/api/v1/devices/token123")
                .with(jwtAs(SUBJECT_U1)))
               .andExpect(status().isNoContent());
    }

    @Test
    void registerDevice_unauthenticated_returns401() throws Exception {
        String body = "{\"pushToken\":\"token123\",\"platform\":\"ANDROID\"}";
        mockMvc.perform(post("/api/v1/devices")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
               .andExpect(status().isUnauthorized());
    }

    @Test
    void unregisterDevice_unauthenticated_returns401() throws Exception {
        mockMvc.perform(delete("/api/v1/devices/token123"))
               .andExpect(status().isUnauthorized());
    }
}
