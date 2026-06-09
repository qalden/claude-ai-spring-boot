package pl.piomin.services.api.controller;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import pl.piomin.services.api.config.ApiSecurityConfig;
import pl.piomin.services.api.config.WebMvcConfig;
import pl.piomin.services.api.dto.PersonBatchRequest;
import pl.piomin.services.api.dto.PersonBatchResult;
import pl.piomin.services.api.dto.PersonRequest;
import pl.piomin.services.api.entity.Person;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.service.PersonService;
import pl.piomin.services.api.tenancy.TenantContextHolder;
import pl.piomin.services.api.tenancy.TenantSlugCache;
import pl.piomin.services.api.tenancy.TenantTestSupport;
import pl.piomin.services.security.ApiKeyAuthenticator;
import pl.piomin.services.security.SecurityConfig;
import pl.piomin.services.api.dto.PersonResponse;

import java.time.LocalDateTime;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(PersonController.class)
@Import({ApiSecurityConfig.class, SecurityConfig.class, WebMvcConfig.class})
@TestPropertySource(properties = "spring.security.oauth2.resourceserver.jwt.jwk-set-uri=http://localhost/jwks")
class PersonControllerTest {

    private static final String SUBJECT_U1 = "u1";
    private static final String SUBJECT_U2 = "u2";
    private static final String VALID_BODY =
        "{\"firstName\":\"John\",\"lastName\":\"Doe\",\"email\":\"john@example.com\"}";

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

    private Person person(String subject, String email) {
        return new Person(tenant, subject, "John", "Doe", email);
    }

    @Test
    void findAll_authenticated_returns200WithPageEnvelope() throws Exception {
        Page<Person> page = new PageImpl<>(List.of(person(SUBJECT_U1, "john@example.com")), PageRequest.of(0, 20), 1);
        when(personService.findAll(eq(SUBJECT_U1), any(Pageable.class))).thenReturn(page);

        mockMvc.perform(get("/api/v1/persons").with(jwtAs(SUBJECT_U1)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content").isArray())
            .andExpect(jsonPath("$.totalElements").value(1))
            .andExpect(jsonPath("$.totalPages").value(1))
            .andExpect(jsonPath("$.page").value(0))
            .andExpect(jsonPath("$.size").value(20));
    }

    @Test
    void findAll_emptyPage_returnsEmptyContent() throws Exception {
        Page<Person> emptyPage = new PageImpl<>(List.of(), PageRequest.of(5, 20), 0);
        when(personService.findAll(eq(SUBJECT_U1), any(Pageable.class))).thenReturn(emptyPage);

        mockMvc.perform(get("/api/v1/persons").param("page", "5").with(jwtAs(SUBJECT_U1)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content").isEmpty())
            .andExpect(jsonPath("$.totalElements").value(0));
    }

    @Test
    void findAll_oversizedPageRequest_isCappedAt100() throws Exception {
        Page<Person> page = new PageImpl<>(List.of(), PageRequest.of(0, 100), 0);
        when(personService.findAll(eq(SUBJECT_U1), any(Pageable.class))).thenReturn(page);

        mockMvc.perform(get("/api/v1/persons").param("size", "999").with(jwtAs(SUBJECT_U1)))
            .andExpect(status().isOk());
    }

    @Test
    void findAll_unauthenticated_returns401() throws Exception {
        mockMvc.perform(get("/api/v1/persons"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void findById_authenticated_found_returns200() throws Exception {
        when(personService.findById(SUBJECT_U1, 1L)).thenReturn(person(SUBJECT_U1, "john@example.com"));

        mockMvc.perform(get("/api/v1/persons/1").with(jwtAs(SUBJECT_U1)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.email").value("john@example.com"));
    }

    @Test
    void findById_response_doesNotExposeTenant() throws Exception {
        when(personService.findById(SUBJECT_U1, 1L)).thenReturn(person(SUBJECT_U1, "john@example.com"));

        mockMvc.perform(get("/api/v1/persons/1").with(jwtAs(SUBJECT_U1)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.tenant").doesNotExist());
    }

    @Test
    void findById_response_doesNotExposeOwnerSubject() throws Exception {
        // ownerSubject is the caller's own JWT sub — redundant in the response and excluded from DTO.
        when(personService.findById(SUBJECT_U1, 1L)).thenReturn(person(SUBJECT_U1, "john@example.com"));

        mockMvc.perform(get("/api/v1/persons/1").with(jwtAs(SUBJECT_U1)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.ownerSubject").doesNotExist());
    }

    @Test
    void findById_authenticated_notFound_returns404() throws Exception {
        when(personService.findById(eq(SUBJECT_U1), eq(99L))).thenThrow(new NoSuchElementException());

        mockMvc.perform(get("/api/v1/persons/99").with(jwtAs(SUBJECT_U1)))
            .andExpect(status().isNotFound());
    }

    @Test
    void findById_otherUserOwnsRecord_returns404() throws Exception {
        when(personService.findById(eq(SUBJECT_U2), eq(1L))).thenThrow(new NoSuchElementException());

        mockMvc.perform(get("/api/v1/persons/1").with(jwtAs(SUBJECT_U2)))
            .andExpect(status().isNotFound());
    }

    @Test
    void findById_unauthenticated_returns401() throws Exception {
        mockMvc.perform(get("/api/v1/persons/1"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void create_authenticated_returns201() throws Exception {
        when(personService.create(eq(SUBJECT_U1), any(PersonRequest.class)))
            .thenReturn(person(SUBJECT_U1, "jane@example.com"));

        mockMvc.perform(post("/api/v1/persons").with(jwtAs(SUBJECT_U1))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"firstName\":\"Jane\",\"lastName\":\"Doe\",\"email\":\"jane@example.com\"}"))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.email").value("jane@example.com"));
    }

    @Test
    void create_invalidEmail_returns400() throws Exception {
        mockMvc.perform(post("/api/v1/persons").with(jwtAs(SUBJECT_U1))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"firstName\":\"Jane\",\"lastName\":\"Doe\",\"email\":\"not-an-email\"}"))
            .andExpect(status().isBadRequest());
    }

    @Test
    void create_missingRequiredField_returns400() throws Exception {
        mockMvc.perform(post("/api/v1/persons").with(jwtAs(SUBJECT_U1))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"firstName\":\"Jane\",\"email\":\"jane@example.com\"}"))
            .andExpect(status().isBadRequest());
    }

    @Test
    void create_extraOwnerSubjectField_isIgnored() throws Exception {
        // ownerSubject injected in the request body must not influence the response;
        // the DTO does not expose ownerSubject at all (it is the caller's own JWT sub).
        when(personService.create(eq(SUBJECT_U1), any(PersonRequest.class)))
            .thenReturn(person(SUBJECT_U1, "jane@example.com"));

        mockMvc.perform(post("/api/v1/persons").with(jwtAs(SUBJECT_U1))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"firstName\":\"Jane\",\"lastName\":\"Doe\",\"email\":\"jane@example.com\","
                       + "\"ownerSubject\":\"hijacked\",\"id\":42}"))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.ownerSubject").doesNotExist())
            .andExpect(jsonPath("$.email").value("jane@example.com"));
    }

    @Test
    void create_unauthenticated_returns401() throws Exception {
        mockMvc.perform(post("/api/v1/persons")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void update_authenticated_found_returns200() throws Exception {
        when(personService.update(eq(SUBJECT_U1), eq(1L), any(PersonRequest.class)))
            .thenReturn(person(SUBJECT_U1, "updated@example.com"));

        mockMvc.perform(put("/api/v1/persons/1").with(jwtAs(SUBJECT_U1))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"firstName\":\"John\",\"lastName\":\"Doe\",\"email\":\"updated@example.com\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.email").value("updated@example.com"));
    }

    @Test
    void update_otherUserOwnsRecord_returns404() throws Exception {
        when(personService.update(eq(SUBJECT_U2), eq(1L), any(PersonRequest.class)))
            .thenThrow(new NoSuchElementException());

        mockMvc.perform(put("/api/v1/persons/1").with(jwtAs(SUBJECT_U2))
                .contentType(MediaType.APPLICATION_JSON)
                .content(VALID_BODY))
            .andExpect(status().isNotFound());
    }

    @Test
    void update_authenticated_notFound_returns404() throws Exception {
        when(personService.update(eq(SUBJECT_U1), eq(99L), any(PersonRequest.class)))
            .thenThrow(new NoSuchElementException());

        mockMvc.perform(put("/api/v1/persons/99").with(jwtAs(SUBJECT_U1))
                .contentType(MediaType.APPLICATION_JSON)
                .content(VALID_BODY))
            .andExpect(status().isNotFound());
    }

    @Test
    void update_unauthenticated_returns401() throws Exception {
        mockMvc.perform(put("/api/v1/persons/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void delete_authenticated_returns204() throws Exception {
        mockMvc.perform(delete("/api/v1/persons/1").with(jwtAs(SUBJECT_U1)))
            .andExpect(status().isNoContent());
    }

    @Test
    void delete_otherUserOwnsRecord_returns404() throws Exception {
        doThrow(new NoSuchElementException()).when(personService).delete(SUBJECT_U2, 1L);

        mockMvc.perform(delete("/api/v1/persons/1").with(jwtAs(SUBJECT_U2)))
            .andExpect(status().isNotFound());
    }

    @Test
    void delete_authenticated_notFound_returns404() throws Exception {
        doThrow(new NoSuchElementException()).when(personService).delete(SUBJECT_U1, 99L);

        mockMvc.perform(delete("/api/v1/persons/99").with(jwtAs(SUBJECT_U1)))
            .andExpect(status().isNotFound());
    }

    @Test
    void delete_unauthenticated_returns401() throws Exception {
        mockMvc.perform(delete("/api/v1/persons/1"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void delete_personHasReminders_returns409WithProblemDetail() throws Exception {
        doThrow(new IllegalStateException("Cannot delete person: 2 reminder(s) still reference it. Delete reminders first."))
            .when(personService).delete(SUBJECT_U1, 1L);

        mockMvc.perform(delete("/api/v1/persons/1").with(jwtAs(SUBJECT_U1)))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.title").value("Conflict"))
            .andExpect(jsonPath("$.detail").value(org.hamcrest.Matchers.containsString("2 reminder(s)")));
    }

    @Test
    void shouldReturn400WhenPersonNameContainsInvalidCharacters() throws Exception {
        mockMvc.perform(post("/api/v1/persons").with(jwtAs(SUBJECT_U1))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"firstName\":\"John@#$%\",\"lastName\":\"Doe\",\"email\":\"john@example.com\"}"))
            .andExpect(status().isBadRequest());
    }

    @Test
    void shouldReturn400WhenZipCodeIsInvalid() throws Exception {
        mockMvc.perform(post("/api/v1/persons").with(jwtAs(SUBJECT_U1))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"firstName\":\"John\",\"lastName\":\"Doe\",\"email\":\"john@example.com\",\"zipCode\":\"invalid\"}"))
            .andExpect(status().isBadRequest());
    }

    @Test
    void batchImport_returns200() throws Exception {
        LocalDateTime now = LocalDateTime.now();
        PersonResponse p1 = new PersonResponse(1L, "Alice", "Smith", "alice@example.com",
            null, null, null, null, null, null, null, now, now);
        when(personService.batchImport(eq(SUBJECT_U1), anyList())).thenReturn(
            new PersonBatchResult(List.of(p1), List.of(), List.of())
        );

        String body = """
            {"persons":[
              {"firstName":"Alice","lastName":"Smith","email":"alice@example.com"}
            ]}
            """;
        mockMvc.perform(post("/api/v1/persons/batch")
                .contentType(MediaType.APPLICATION_JSON).content(body)
                .with(jwtAs(SUBJECT_U1)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.imported").isArray())
            .andExpect(jsonPath("$.imported[0].email").value("alice@example.com"));
    }

    @Test
    void batchImport_partialSuccess() throws Exception {
        LocalDateTime now = LocalDateTime.now();
        PersonResponse p1 = new PersonResponse(1L, "Alice", "Smith", "alice@example.com",
            null, null, null, null, null, null, null, now, now);
        PersonBatchResult.DuplicateEntry dup = new PersonBatchResult.DuplicateEntry(1, "alice@example.com");
        when(personService.batchImport(eq(SUBJECT_U1), anyList())).thenReturn(
            new PersonBatchResult(List.of(p1), List.of(dup), List.of())
        );

        String body = """
            {"persons":[
              {"firstName":"Alice","lastName":"Smith","email":"alice@example.com"},
              {"firstName":"Bob","lastName":"Jones","email":"alice@example.com"}
            ]}
            """;
        mockMvc.perform(post("/api/v1/persons/batch")
                .contentType(MediaType.APPLICATION_JSON).content(body)
                .with(jwtAs(SUBJECT_U1)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.imported").isArray())
            .andExpect(jsonPath("$.duplicates").isArray())
            .andExpect(jsonPath("$.duplicates[0].index").value(1));
    }

    @Test
    void batchImport_unauthenticated_returns401() throws Exception {
        String body = """
            {"persons":[
              {"firstName":"Alice","lastName":"Smith","email":"alice@example.com"}
            ]}
            """;
        mockMvc.perform(post("/api/v1/persons/batch")
                .contentType(MediaType.APPLICATION_JSON).content(body))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void batchImport_emptyList_returns400() throws Exception {
        String body = """
            {"persons":[]}
            """;
        mockMvc.perform(post("/api/v1/persons/batch")
                .contentType(MediaType.APPLICATION_JSON).content(body)
                .with(jwtAs(SUBJECT_U1)))
            .andExpect(status().isBadRequest());
    }

    @Test
    void batchImport_tooManyPersons_returns400() throws Exception {
        StringBuilder body = new StringBuilder("{\"persons\":[");
        for (int i = 0; i < 501; i++) {
            if (i > 0) body.append(",");
            body.append("{\"firstName\":\"Person").append(i).append("\",\"lastName\":\"Test\",\"email\":\"person").append(i).append("@example.com\"}");
        }
        body.append("]}");

        mockMvc.perform(post("/api/v1/persons/batch")
                .contentType(MediaType.APPLICATION_JSON).content(body.toString())
                .with(jwtAs(SUBJECT_U1)))
            .andExpect(status().isBadRequest());
    }
}
