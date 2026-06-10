package pl.piomin.services.security;

import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;
import java.time.Instant;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;

class JwtAudienceValidatorTest {

    private final JwtAudienceValidator validator = new JwtAudienceValidator();

    @Test
    void shouldValidateWhenAudienceIsPresent() {
        OAuth2TokenValidatorResult result = validator.validate(createJwt(List.of("person-api")));

        assertFalse(result.hasErrors());
    }

    @Test
    void shouldValidateWhenAudienceContainsExpected() {
        OAuth2TokenValidatorResult result = validator.validate(createJwt(List.of("person-api", "other-api")));

        assertFalse(result.hasErrors());
    }

    @Test
    void shouldRejectWhenAudienceIsEmpty() {
        OAuth2TokenValidatorResult result = validator.validate(createJwt(List.of()));

        assertTrue(result.hasErrors());
    }

    @Test
    void shouldRejectWhenAudienceIsNull() {
        OAuth2TokenValidatorResult result = validator.validate(createJwtWithNullAudience());

        assertTrue(result.hasErrors());
    }

    @Test
    void shouldRejectWhenAudienceIsWrong() {
        OAuth2TokenValidatorResult result = validator.validate(createJwt(List.of("wrong-audience")));

        assertTrue(result.hasErrors());
    }

    private Jwt createJwt(List<String> audience) {
        Map<String, Object> headers = new HashMap<>();
        headers.put("alg", "RS256");
        headers.put("typ", "JWT");

        Map<String, Object> claims = new HashMap<>();
        claims.put("sub", "test-user");
        claims.put("aud", audience);
        claims.put("iat", Instant.now().getEpochSecond());
        claims.put("exp", Instant.now().plusSeconds(3600).getEpochSecond());

        return new Jwt(
            "test-token",
            Instant.now(),
            Instant.now().plusSeconds(3600),
            headers,
            claims
        );
    }

    private Jwt createJwtWithNullAudience() {
        Map<String, Object> headers = new HashMap<>();
        headers.put("alg", "RS256");
        headers.put("typ", "JWT");

        Map<String, Object> claims = new HashMap<>();
        claims.put("sub", "test-user");
        claims.put("iat", Instant.now().getEpochSecond());
        claims.put("exp", Instant.now().plusSeconds(3600).getEpochSecond());

        return new Jwt(
            "test-token",
            Instant.now(),
            Instant.now().plusSeconds(3600),
            headers,
            claims
        );
    }
}
