package pl.piomin.services.api.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.FilterType;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import pl.piomin.services.api.config.ApiSecurityConfig;
import pl.piomin.services.api.dto.CreateApiKeyRequest;
import pl.piomin.services.api.entity.ApiKey;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.repository.ApiKeyRepository;
import pl.piomin.services.api.security.ApiKeyMinter;
import pl.piomin.services.api.tenancy.TenantContextHolder;
import pl.piomin.services.api.tenancy.TenantResolutionFilter;
import pl.piomin.services.security.SecurityConfig;

import java.lang.reflect.Field;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static pl.piomin.services.api.tenancy.TenantTestSupport.transientTenantWithId;

/**
 * Slice test for ApiKeyController only. Imports the standard security configuration
 * (mirrors ReminderControllerTest) so the filter chain populates {@code Authentication}
 * — but excludes the Phase 2 tenancy beans since exercising those is the job of the
 * Layer 3 integration tests in Tasks 15 and 16. TenantContextHolder is set manually
 * in {@link BeforeEach} because the TenantResolutionFilter is intentionally absent.
 */
@WebMvcTest(controllers = ApiKeyController.class,
    excludeFilters = @ComponentScan.Filter(type = FilterType.ASSIGNABLE_TYPE, classes = TenantResolutionFilter.class))
@Import({ApiSecurityConfig.class, SecurityConfig.class})
@TestPropertySource(properties = "spring.security.oauth2.resourceserver.jwt.jwk-set-uri=http://localhost/jwks")
class ApiKeyControllerTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @MockitoBean private ApiKeyRepository repository;
    @MockitoBean private ApiKeyMinter minter;
    @MockitoBean private JwtDecoder jwtDecoder;

    private final Tenant tenant = transientTenantWithId(1L);

    @BeforeEach
    void setTenant() { TenantContextHolder.setCurrent(tenant); }

    @AfterEach
    void clearTenant() { TenantContextHolder.clear(); }

    @Test
    void post_validBody_returns201_withPlaintext() throws Exception {
        ApiKey saved = new ApiKey("kid", new byte[]{1}, tenant, "alice", "ci-bot");
        setIdReflectively(saved, 42L);
        when(minter.mint(eq(tenant), eq("alice"), eq("ci-bot")))
            .thenReturn(new ApiKeyMinter.Result(saved, "pak_kid_secret"));
        when(repository.save(any())).thenReturn(saved);

        mockMvc.perform(post("/api-keys")
                .with(jwtAs("alice"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new CreateApiKeyRequest("ci-bot"))))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.plaintext").value("pak_kid_secret"))
            .andExpect(jsonPath("$.label").value("ci-bot"))
            .andExpect(jsonPath("$.keyId").value("kid"));
    }

    @Test
    void post_blankLabel_returns400() throws Exception {
        mockMvc.perform(post("/api-keys")
                .with(jwtAs("alice"))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"label\":\"\"}"))
            .andExpect(status().isBadRequest());
    }

    @Test
    void get_returnsPagedListWithoutPlaintextOrHash() throws Exception {
        ApiKey k = new ApiKey("kid", new byte[]{1}, tenant, "alice", "ci-bot");
        setIdReflectively(k, 7L);
        Page<ApiKey> page = new PageImpl<>(List.of(k), PageRequest.of(0, 20), 1);
        when(repository.findByTenantAndOwnerSubject(eq(tenant), eq("alice"), any())).thenReturn(page);

        mockMvc.perform(get("/api-keys").with(jwtAs("alice")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content[0].keyId").value("kid"))
            .andExpect(jsonPath("$.content[0].plaintext").doesNotExist())
            .andExpect(jsonPath("$.content[0].secretHash").doesNotExist())
            .andExpect(jsonPath("$.totalElements").value(1));
    }

    @Test
    void delete_existingKey_returns204() throws Exception {
        ApiKey k = new ApiKey("kid", new byte[]{1}, tenant, "alice", "ci-bot");
        setIdReflectively(k, 7L);
        when(repository.findByIdAndTenantAndOwnerSubject(7L, tenant, "alice"))
            .thenReturn(Optional.of(k));

        mockMvc.perform(delete("/api-keys/7").with(jwtAs("alice")))
            .andExpect(status().isNoContent());

        assertThat(k.getRevokedAt()).isNotNull();
        verify(repository).save(k);
    }

    @Test
    void delete_otherUserKey_returns404_idor() throws Exception {
        when(repository.findByIdAndTenantAndOwnerSubject(99L, tenant, "alice"))
            .thenReturn(Optional.empty());

        mockMvc.perform(delete("/api-keys/99").with(jwtAs("alice")))
            .andExpect(status().isNotFound());
    }

    @Test
    void delete_alreadyRevokedKey_returns404() throws Exception {
        ApiKey k = new ApiKey("kid", new byte[]{1}, tenant, "alice", "ci-bot");
        setIdReflectively(k, 7L);
        k.revoke();
        when(repository.findByIdAndTenantAndOwnerSubject(7L, tenant, "alice"))
            .thenReturn(Optional.of(k));

        mockMvc.perform(delete("/api-keys/7").with(jwtAs("alice")))
            .andExpect(status().isNotFound());
    }

    private static RequestPostProcessor jwtAs(String subject) {
        return jwt().jwt(j -> j.subject(subject)).authorities(
            new org.springframework.security.core.authority.SimpleGrantedAuthority("ROLE_user"));
    }

    private static void setIdReflectively(ApiKey key, long id) {
        try {
            Field f = ApiKey.class.getDeclaredField("id");
            f.setAccessible(true);
            f.set(key, id);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }
}
