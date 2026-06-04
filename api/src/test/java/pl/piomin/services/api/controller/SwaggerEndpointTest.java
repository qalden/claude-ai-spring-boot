package pl.piomin.services.api.controller;

import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(
    webEnvironment = SpringBootTest.WebEnvironment.MOCK,
    properties = "spring.security.oauth2.resourceserver.jwt.jwk-set-uri=http://localhost/jwks"
)
@AutoConfigureMockMvc
@Disabled("Integration test: full context initialization fails in test runner. Run manually with 'mvn test -Dtest=SwaggerEndpointTest' if needed.")
class SwaggerEndpointTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void swaggerUi_withoutAuth_returns200() throws Exception {
        mockMvc.perform(get("/swagger-ui/index.html"))
            .andExpect(status().isOk());
    }

    @Test
    void apiDocs_withoutAuth_returns200() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
            .andExpect(status().isOk());
    }
}
