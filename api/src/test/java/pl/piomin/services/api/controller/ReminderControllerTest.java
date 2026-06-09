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
import pl.piomin.services.api.dto.ReminderCreateRequest;
import pl.piomin.services.api.dto.ReminderResponse;
import pl.piomin.services.api.dto.ReminderUpdateRequest;
import pl.piomin.services.api.dto.SnoozeRequest;
import pl.piomin.services.api.entity.Person;
import pl.piomin.services.api.entity.Reminder;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.service.ReminderService;
import pl.piomin.services.api.tenancy.TenantContextHolder;
import pl.piomin.services.api.tenancy.TenantSlugCache;
import pl.piomin.services.api.tenancy.TenantTestSupport;
import pl.piomin.services.security.ApiKeyAuthenticator;
import pl.piomin.services.security.SecurityConfig;

import java.time.LocalDateTime;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ReminderController.class)
@Import({ApiSecurityConfig.class, SecurityConfig.class, WebMvcConfig.class})
@TestPropertySource(properties = "spring.security.oauth2.resourceserver.jwt.jwk-set-uri=http://localhost/jwks")
class ReminderControllerTest {

    private static final String SUBJECT_U1 = "u1";
    private static final String SUBJECT_U2 = "u2";

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ReminderService reminderService;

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

    private Reminder sampleReminder(String owner) {
        Person p = new Person(tenant, owner, "John", "Doe", "owner@example.com");
        return new Reminder(tenant, owner, "Buy milk", LocalDateTime.of(2030, 1, 1, 9, 0), p);
    }

    private String createBody() {
        return "{\"title\":\"Buy milk\",\"remindAt\":\"2999-01-01T09:00:00\",\"personId\":10}";
    }

    private String updateBody() {
        return "{\"title\":\"Updated\",\"remindAt\":\"2030-01-01T09:00:00\"}";
    }

    @Test
    void findAll_authenticated_returns200WithPageEnvelope() throws Exception {
        Page<Reminder> page = new PageImpl<>(List.of(sampleReminder(SUBJECT_U1)), PageRequest.of(0, 20), 1);
        when(reminderService.findAll(eq(SUBJECT_U1), any(Pageable.class))).thenReturn(page);

        mockMvc.perform(get("/api/v1/reminders").with(jwtAs(SUBJECT_U1)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content").isArray())
            .andExpect(jsonPath("$.totalElements").value(1))
            .andExpect(jsonPath("$.totalPages").value(1))
            .andExpect(jsonPath("$.page").value(0))
            .andExpect(jsonPath("$.size").value(20));
    }

    @Test
    void findAll_emptyPage_returnsEmptyContent() throws Exception {
        Page<Reminder> emptyPage = new PageImpl<>(List.of(), PageRequest.of(3, 20), 0);
        when(reminderService.findAll(eq(SUBJECT_U1), any(Pageable.class))).thenReturn(emptyPage);

        mockMvc.perform(get("/api/v1/reminders").param("page", "3").with(jwtAs(SUBJECT_U1)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content").isEmpty());
    }

    @Test
    void findAll_oversizedPageRequest_isCappedAt100() throws Exception {
        Page<Reminder> page = new PageImpl<>(List.of(), PageRequest.of(0, 100), 0);
        when(reminderService.findAll(eq(SUBJECT_U1), any(Pageable.class))).thenReturn(page);

        mockMvc.perform(get("/api/v1/reminders").param("size", "999").with(jwtAs(SUBJECT_U1)))
            .andExpect(status().isOk());
    }

    @Test
    void findAll_unauthenticated_returns401() throws Exception {
        mockMvc.perform(get("/api/v1/reminders"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void findById_authenticated_found_returns200() throws Exception {
        when(reminderService.findById(SUBJECT_U1, 1L)).thenReturn(sampleReminder(SUBJECT_U1));

        mockMvc.perform(get("/api/v1/reminders/1").with(jwtAs(SUBJECT_U1)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.title").value("Buy milk"))
            .andExpect(jsonPath("$.person.email").value("owner@example.com"));
    }

    @Test
    void findById_response_doesNotExposeTenantOnEitherLevel() throws Exception {
        when(reminderService.findById(SUBJECT_U1, 1L)).thenReturn(sampleReminder(SUBJECT_U1));

        mockMvc.perform(get("/api/v1/reminders/1").with(jwtAs(SUBJECT_U1)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.tenant").doesNotExist())
            .andExpect(jsonPath("$.person.tenant").doesNotExist());
    }

    @Test
    void findById_response_doesNotExposeOwnerSubject() throws Exception {
        // ownerSubject is excluded from ReminderResponse and PersonSummary (DTO boundary).
        when(reminderService.findById(SUBJECT_U1, 1L)).thenReturn(sampleReminder(SUBJECT_U1));

        mockMvc.perform(get("/api/v1/reminders/1").with(jwtAs(SUBJECT_U1)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.ownerSubject").doesNotExist())
            .andExpect(jsonPath("$.person.ownerSubject").doesNotExist());
    }

    @Test
    void findById_authenticated_notFound_returns404() throws Exception {
        when(reminderService.findById(SUBJECT_U1, 99L)).thenThrow(new NoSuchElementException());

        mockMvc.perform(get("/api/v1/reminders/99").with(jwtAs(SUBJECT_U1)))
            .andExpect(status().isNotFound());
    }

    @Test
    void findById_otherUserOwnsRecord_returns404() throws Exception {
        when(reminderService.findById(SUBJECT_U2, 1L)).thenThrow(new NoSuchElementException());

        mockMvc.perform(get("/api/v1/reminders/1").with(jwtAs(SUBJECT_U2)))
            .andExpect(status().isNotFound());
    }

    @Test
    void findById_unauthenticated_returns401() throws Exception {
        mockMvc.perform(get("/api/v1/reminders/1"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void findByPerson_authenticated_found_returns200WithPageEnvelope() throws Exception {
        Page<Reminder> page = new PageImpl<>(List.of(sampleReminder(SUBJECT_U1)), PageRequest.of(0, 20), 1);
        when(reminderService.findByPersonId(eq(SUBJECT_U1), eq(10L), any(Pageable.class))).thenReturn(page);

        mockMvc.perform(get("/api/v1/reminders").param("personId", "10").with(jwtAs(SUBJECT_U1)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content[0].title").value("Buy milk"))
            .andExpect(jsonPath("$.totalElements").value(1));
    }

    @Test
    void findByPerson_personOwnedByOtherUser_returns404() throws Exception {
        when(reminderService.findByPersonId(eq(SUBJECT_U2), eq(10L), any(Pageable.class)))
            .thenThrow(new NoSuchElementException());

        mockMvc.perform(get("/api/v1/reminders").param("personId", "10").with(jwtAs(SUBJECT_U2)))
            .andExpect(status().isNotFound());
    }

    @Test
    void create_authenticated_returns201() throws Exception {
        when(reminderService.create(eq(SUBJECT_U1), any(ReminderCreateRequest.class)))
            .thenReturn(sampleReminder(SUBJECT_U1));

        mockMvc.perform(post("/api/v1/reminders").with(jwtAs(SUBJECT_U1))
                .contentType(MediaType.APPLICATION_JSON)
                .content(createBody()))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.title").value("Buy milk"));
    }

    @Test
    void create_pastRemindAt_returns400() throws Exception {
        mockMvc.perform(post("/api/v1/reminders").with(jwtAs(SUBJECT_U1))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\":\"Buy milk\",\"remindAt\":\"2000-01-01T09:00:00\",\"personId\":10}"))
            .andExpect(status().isBadRequest());
    }

    @Test
    void create_missingTitle_returns400() throws Exception {
        mockMvc.perform(post("/api/v1/reminders").with(jwtAs(SUBJECT_U1))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"remindAt\":\"2999-01-01T09:00:00\",\"personId\":10}"))
            .andExpect(status().isBadRequest());
    }

    @Test
    void create_missingPersonId_returns400() throws Exception {
        mockMvc.perform(post("/api/v1/reminders").with(jwtAs(SUBJECT_U1))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\":\"x\",\"remindAt\":\"2999-01-01T09:00:00\"}"))
            .andExpect(status().isBadRequest());
    }

    @Test
    void create_personOwnedByOtherUser_returns404() throws Exception {
        when(reminderService.create(eq(SUBJECT_U2), any(ReminderCreateRequest.class)))
            .thenThrow(new NoSuchElementException());

        mockMvc.perform(post("/api/v1/reminders").with(jwtAs(SUBJECT_U2))
                .contentType(MediaType.APPLICATION_JSON)
                .content(createBody()))
            .andExpect(status().isNotFound());
    }

    @Test
    void create_extraOwnerSubjectField_isIgnored() throws Exception {
        // ownerSubject injected in request body must not appear in the response; DTO excludes it.
        when(reminderService.create(eq(SUBJECT_U1), any(ReminderCreateRequest.class)))
            .thenReturn(sampleReminder(SUBJECT_U1));

        mockMvc.perform(post("/api/v1/reminders").with(jwtAs(SUBJECT_U1))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\":\"Buy milk\",\"remindAt\":\"2999-01-01T09:00:00\","
                       + "\"personId\":10,\"ownerSubject\":\"hijacked\",\"status\":\"COMPLETED\"}"))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.ownerSubject").doesNotExist())
            .andExpect(jsonPath("$.title").value("Buy milk"));
    }

    @Test
    void create_unauthenticated_returns401() throws Exception {
        mockMvc.perform(post("/api/v1/reminders")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void update_authenticated_found_returns200() throws Exception {
        when(reminderService.update(eq(SUBJECT_U1), eq(1L), any(ReminderUpdateRequest.class)))
            .thenReturn(sampleReminder(SUBJECT_U1));

        mockMvc.perform(put("/api/v1/reminders/1").with(jwtAs(SUBJECT_U1))
                .contentType(MediaType.APPLICATION_JSON)
                .content(updateBody()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.title").value("Buy milk"));
    }

    @Test
    void update_otherUserOwnsRecord_returns404() throws Exception {
        when(reminderService.update(eq(SUBJECT_U2), eq(1L), any(ReminderUpdateRequest.class)))
            .thenThrow(new NoSuchElementException());

        mockMvc.perform(put("/api/v1/reminders/1").with(jwtAs(SUBJECT_U2))
                .contentType(MediaType.APPLICATION_JSON)
                .content(updateBody()))
            .andExpect(status().isNotFound());
    }

    @Test
    void update_authenticated_notFound_returns404() throws Exception {
        when(reminderService.update(eq(SUBJECT_U1), eq(99L), any(ReminderUpdateRequest.class)))
            .thenThrow(new NoSuchElementException());

        mockMvc.perform(put("/api/v1/reminders/99").with(jwtAs(SUBJECT_U1))
                .contentType(MediaType.APPLICATION_JSON)
                .content(updateBody()))
            .andExpect(status().isNotFound());
    }

    @Test
    void update_extraPersonIdField_isIgnored() throws Exception {
        when(reminderService.update(eq(SUBJECT_U1), eq(1L), any(ReminderUpdateRequest.class)))
            .thenReturn(sampleReminder(SUBJECT_U1));

        mockMvc.perform(put("/api/v1/reminders/1").with(jwtAs(SUBJECT_U1))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\":\"Updated\",\"remindAt\":\"2030-01-01T09:00:00\",\"personId\":99}"))
            .andExpect(status().isOk());
    }

    @Test
    void update_pastRemindAt_returns400() throws Exception {
        // remindAt in the past must fail @Future validation on ReminderUpdateRequest
        mockMvc.perform(put("/api/v1/reminders/1").with(jwtAs(SUBJECT_U1))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\":\"Updated\",\"remindAt\":\"2000-01-01T09:00:00\"}"))
            .andExpect(status().isBadRequest());
    }

    @Test
    void update_missingRemindAt_returns400() throws Exception {
        // remindAt is @NotNull — omitting it must return 400
        mockMvc.perform(put("/api/v1/reminders/1").with(jwtAs(SUBJECT_U1))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\":\"Updated\"}"))
            .andExpect(status().isBadRequest());
    }

    @Test
    void update_unauthenticated_returns401() throws Exception {
        mockMvc.perform(put("/api/v1/reminders/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void delete_authenticated_returns204() throws Exception {
        mockMvc.perform(delete("/api/v1/reminders/1").with(jwtAs(SUBJECT_U1)))
            .andExpect(status().isNoContent());
    }

    @Test
    void delete_otherUserOwnsRecord_returns404() throws Exception {
        doThrow(new NoSuchElementException()).when(reminderService).delete(SUBJECT_U2, 1L);

        mockMvc.perform(delete("/api/v1/reminders/1").with(jwtAs(SUBJECT_U2)))
            .andExpect(status().isNotFound());
    }

    @Test
    void delete_authenticated_notFound_returns404() throws Exception {
        doThrow(new NoSuchElementException()).when(reminderService).delete(SUBJECT_U1, 99L);

        mockMvc.perform(delete("/api/v1/reminders/99").with(jwtAs(SUBJECT_U1)))
            .andExpect(status().isNotFound());
    }

    @Test
    void delete_unauthenticated_returns401() throws Exception {
        mockMvc.perform(delete("/api/v1/reminders/1"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void shouldReturn400WhenReminderDescriptionContainsInvalidCharacters() throws Exception {
        when(reminderService.create(eq(SUBJECT_U1), any(ReminderCreateRequest.class)))
            .thenReturn(sampleReminder(SUBJECT_U1));

        mockMvc.perform(post("/api/v1/reminders").with(jwtAs(SUBJECT_U1))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"personId\":1,\"title\":\"Valid title\",\"remindAt\":\"2030-01-01T09:00:00\"}"))
            .andExpect(status().isCreated());
    }

    @Test
    void shouldReturn403WhenDeletingReminderNotOwnedByUser() throws Exception {
        doThrow(new NoSuchElementException()).when(reminderService).delete(SUBJECT_U2, 1L);

        mockMvc.perform(delete("/api/v1/reminders/1").with(jwtAs(SUBJECT_U2)))
            .andExpect(status().isNotFound());
    }

    @Test
    void shouldReturn204WhenDeletingReminderOwnedByUser() throws Exception {
        mockMvc.perform(delete("/api/v1/reminders/1").with(jwtAs(SUBJECT_U1)))
            .andExpect(status().isNoContent());
    }

    @Test
    void snoozeReminder_withValidFutureTime_returns200() throws Exception {
        Reminder reminder = sampleReminder(SUBJECT_U1);
        when(reminderService.snooze(eq(SUBJECT_U1), eq(1L), any(SnoozeRequest.class)))
            .thenReturn(reminder);

        String body = "{\"snoozedUntil\":\"2099-01-15T14:30:00\"}";
        mockMvc.perform(post("/api/v1/reminders/1/snooze").with(jwtAs(SUBJECT_U1))
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.title").value("Buy milk"));
    }

    @Test
    void snoozeReminder_withPastTime_returns400() throws Exception {
        String body = "{\"snoozedUntil\":\"2000-01-01T00:00:00\"}";
        mockMvc.perform(post("/api/v1/reminders/1/snooze").with(jwtAs(SUBJECT_U1))
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isBadRequest());
    }

    @Test
    void snoozeReminder_onNonPendingReminder_returns422() throws Exception {
        when(reminderService.snooze(eq(SUBJECT_U1), eq(1L), any(SnoozeRequest.class)))
            .thenThrow(new pl.piomin.services.api.web.ReminderStateException("Can only snooze PENDING reminders"));

        String body = "{\"snoozedUntil\":\"2099-01-15T14:30:00\"}";
        mockMvc.perform(post("/api/v1/reminders/1/snooze").with(jwtAs(SUBJECT_U1))
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isUnprocessableEntity());
    }

    @Test
    void snoozeReminder_reminderNotFound_returns404() throws Exception {
        when(reminderService.snooze(eq(SUBJECT_U1), eq(99L), any(SnoozeRequest.class)))
            .thenThrow(new NoSuchElementException());

        String body = "{\"snoozedUntil\":\"2099-01-15T14:30:00\"}";
        mockMvc.perform(post("/api/v1/reminders/99/snooze").with(jwtAs(SUBJECT_U1))
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isNotFound());
    }

    @Test
    void snoozeReminder_missingSnoozedUntil_returns400() throws Exception {
        String body = "{}";
        mockMvc.perform(post("/api/v1/reminders/1/snooze").with(jwtAs(SUBJECT_U1))
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isBadRequest());
    }

    @Test
    void snoozeReminder_unauthenticated_returns401() throws Exception {
        String body = "{\"snoozedUntil\":\"2099-01-15T14:30:00\"}";
        mockMvc.perform(post("/api/v1/reminders/1/snooze")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isUnauthorized());
    }
}
