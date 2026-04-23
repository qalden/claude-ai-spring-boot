package pl.piomin.services.api.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import pl.piomin.services.api.entity.Person;
import pl.piomin.services.api.service.PersonService;
import pl.piomin.services.security.SecurityConfig;

import java.util.List;
import java.util.NoSuchElementException;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(PersonController.class)
@Import(SecurityConfig.class)
@TestPropertySource(properties = "spring.security.oauth2.resourceserver.jwt.jwk-set-uri=http://localhost/jwks")
class PersonControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private PersonService personService;

    @MockitoBean
    private JwtDecoder jwtDecoder;

    @Test
    void findAll_authenticated_returns200() throws Exception {
        when(personService.findAll()).thenReturn(List.of());
        mockMvc.perform(get("/persons").with(jwt()))
            .andExpect(status().isOk());
    }

    @Test
    void findAll_unauthenticated_returns401() throws Exception {
        mockMvc.perform(get("/persons"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void findById_authenticated_found_returns200() throws Exception {
        Person p = new Person();
        p.setId(1L);
        p.setFirstName("John");
        p.setLastName("Doe");
        p.setEmail("john@example.com");
        when(personService.findById(1L)).thenReturn(p);

        mockMvc.perform(get("/persons/1").with(jwt()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.email").value("john@example.com"));
    }

    @Test
    void findById_authenticated_notFound_returns404() throws Exception {
        when(personService.findById(99L)).thenThrow(new NoSuchElementException());

        mockMvc.perform(get("/persons/99").with(jwt()))
            .andExpect(status().isNotFound());
    }

    @Test
    void findById_unauthenticated_returns401() throws Exception {
        mockMvc.perform(get("/persons/1"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void create_authenticated_returns201() throws Exception {
        Person p = new Person();
        p.setFirstName("Jane");
        p.setLastName("Doe");
        p.setEmail("jane@example.com");
        when(personService.create(any(Person.class))).thenReturn(p);

        mockMvc.perform(post("/persons").with(jwt())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(p)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.email").value("jane@example.com"));
    }

    @Test
    void create_unauthenticated_returns401() throws Exception {
        mockMvc.perform(post("/persons")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void update_authenticated_found_returns200() throws Exception {
        Person p = new Person();
        p.setId(1L);
        p.setEmail("updated@example.com");
        when(personService.update(eq(1L), any(Person.class))).thenReturn(p);

        mockMvc.perform(put("/persons/1").with(jwt())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(p)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.email").value("updated@example.com"));
    }

    @Test
    void update_authenticated_notFound_returns404() throws Exception {
        when(personService.update(eq(99L), any(Person.class))).thenThrow(new NoSuchElementException());

        mockMvc.perform(put("/persons/99").with(jwt())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}"))
            .andExpect(status().isNotFound());
    }

    @Test
    void update_unauthenticated_returns401() throws Exception {
        mockMvc.perform(put("/persons/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void delete_authenticated_returns204() throws Exception {
        mockMvc.perform(delete("/persons/1").with(jwt()))
            .andExpect(status().isNoContent());
    }

    @Test
    void delete_authenticated_notFound_returns404() throws Exception {
        doThrow(new NoSuchElementException()).when(personService).delete(99L);

        mockMvc.perform(delete("/persons/99").with(jwt()))
            .andExpect(status().isNotFound());
    }

    @Test
    void delete_unauthenticated_returns401() throws Exception {
        mockMvc.perform(delete("/persons/1"))
            .andExpect(status().isUnauthorized());
    }
}
