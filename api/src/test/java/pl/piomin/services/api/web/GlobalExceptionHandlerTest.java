package pl.piomin.services.api.web;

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
import pl.piomin.services.api.controller.PersonController;
import pl.piomin.services.api.dto.PersonRequest;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.service.PersonService;
import pl.piomin.services.api.tenancy.TenantContextHolder;
import pl.piomin.services.api.tenancy.TenantSlugCache;
import pl.piomin.services.api.tenancy.TenantTestSupport;
import pl.piomin.services.security.ApiKeyAuthenticator;
import pl.piomin.services.security.SecurityConfig;

import pl.piomin.services.api.web.ReminderStateException;

import java.util.NoSuchElementException;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = PersonController.class)
@Import({ApiSecurityConfig.class, SecurityConfig.class})
@TestPropertySource(properties = "spring.security.oauth2.resourceserver.jwt.jwk-set-uri=http://localhost/jwks")
class GlobalExceptionHandlerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private PersonService personService;

    @MockitoBean
    private JwtDecoder jwtDecoder;

    @MockitoBean
    private TenantSlugCache tenantSlugCache;

    @MockitoBean
    private ApiKeyAuthenticator apiKeyAuthenticator;

    @BeforeEach
    void setUpTenant() {
        Tenant tenant = TenantTestSupport.transientTenantWithId(1L);
        when(tenantSlugCache.get("default")).thenReturn(Optional.of(tenant));
    }

    @AfterEach
    void clearTenant() {
        TenantContextHolder.clear();
    }

    @Test
    void validationError_returns400_withProblemDetailBody() throws Exception {
        mockMvc.perform(post("/api/v1/persons").with(TenantTestSupport.mintJwtPostProcessor("u1", "default"))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"firstName\":\"\",\"lastName\":\"\",\"email\":\"not-an-email\"}"))
            .andExpect(status().isBadRequest())
            .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
            .andExpect(jsonPath("$.title").value("Bad Request"))
            .andExpect(jsonPath("$.status").value(400))
            .andExpect(jsonPath("$.errors").exists())
            .andExpect(jsonPath("$.errors.email").exists())
            .andExpect(jsonPath("$.errors.firstName").exists());
    }

    @Test
    void notFound_returns404_withGenericDetailMessage() throws Exception {
        when(personService.findById(eq("u1"), eq(99L)))
            .thenThrow(new NoSuchElementException("Person not found: 99"));

        mockMvc.perform(get("/api/v1/persons/99").with(TenantTestSupport.mintJwtPostProcessor("u1", "default")))
            .andExpect(status().isNotFound())
            .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
            .andExpect(jsonPath("$.title").value("Not Found"))
            .andExpect(jsonPath("$.status").value(404))
            .andExpect(jsonPath("$.detail").value("Resource not found"));
    }

    @Test
    void unhandledException_returns500_withGenericMessageAndNoLeakage() throws Exception {
        when(personService.findById(eq("u1"), any()))
            .thenThrow(new RuntimeException("SQLState[23505] duplicate key in PUBLIC.PERSON"));

        mockMvc.perform(get("/api/v1/persons/1").with(TenantTestSupport.mintJwtPostProcessor("u1", "default")))
            .andExpect(status().isInternalServerError())
            .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
            .andExpect(jsonPath("$.title").value("Internal Server Error"))
            .andExpect(jsonPath("$.status").value(500))
            .andExpect(jsonPath("$.detail").value("An unexpected error occurred"))
            .andExpect(jsonPath("$.detail").value(org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("SQLState"))))
            .andExpect(jsonPath("$.detail").value(org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("duplicate"))));
    }

    @Test
    void illegalArgument_returns400_withMessage() throws Exception {
        when(personService.create(eq("u1"), any(PersonRequest.class)))
            .thenThrow(new IllegalArgumentException("email must contain @"));

        mockMvc.perform(post("/api/v1/persons").with(TenantTestSupport.mintJwtPostProcessor("u1", "default"))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"firstName\":\"a\",\"lastName\":\"b\",\"email\":\"a@b.com\"}"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.title").value("Bad Request"))
            .andExpect(jsonPath("$.detail").value("email must contain @"));
    }

    @Test
    void illegalState_returns409_forResourceConflict() throws Exception {
        when(personService.create(eq("u1"), any(PersonRequest.class)))
            .thenThrow(new IllegalStateException("Cannot delete person: 2 reminder(s) still reference it"));

        mockMvc.perform(post("/api/v1/persons").with(TenantTestSupport.mintJwtPostProcessor("u1", "default"))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"firstName\":\"a\",\"lastName\":\"b\",\"email\":\"a@b.com\"}"))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.title").value("Conflict"));
    }

    @Test
    void reminderStateException_returns422_forInvalidStateMachineTransition() throws Exception {
        when(personService.create(eq("u1"), any(PersonRequest.class)))
            .thenThrow(new ReminderStateException("Cannot revert a reminder to PENDING from CANCELLED"));

        mockMvc.perform(post("/api/v1/persons").with(TenantTestSupport.mintJwtPostProcessor("u1", "default"))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"firstName\":\"a\",\"lastName\":\"b\",\"email\":\"a@b.com\"}"))
            .andExpect(status().isUnprocessableEntity())
            .andExpect(jsonPath("$.title").value("Unprocessable Entity"))
            .andExpect(jsonPath("$.status").value(422));
    }

    @Test
    void dataIntegrityViolation_returns409_withGenericMessage() throws Exception {
        when(personService.create(eq("u1"), any(PersonRequest.class)))
            .thenThrow(new org.springframework.dao.DataIntegrityViolationException(
                "duplicate key value violates unique constraint \"person_email_key\""));

        mockMvc.perform(post("/api/v1/persons").with(TenantTestSupport.mintJwtPostProcessor("u1", "default"))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"firstName\":\"a\",\"lastName\":\"b\",\"email\":\"a@b.com\"}"))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.title").value("Conflict"))
            .andExpect(jsonPath("$.detail").value("Conflict with existing record"))
            .andExpect(jsonPath("$.detail").value(
                org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("constraint"))));
    }
}
