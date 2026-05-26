package pl.piomin.services.security;

import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.test.util.ReflectionTestUtils;
import java.time.Instant;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;

class JwtAudienceValidatorTest {

    @Test
    void shouldValidateWhenAudienceIsPresent() {
        Jwt jwt = createJwt(List.of("person-api"));

        assertDoesNotThrow(() -> JwtAudienceValidator.validate(jwt));
    }

    @Test
    void shouldThrowWhenAudienceIsEmpty() {
        Jwt jwt = createJwt(List.of());

        assertThrows(JwtException.class, () -> JwtAudienceValidator.validate(jwt));
    }

    @Test
    void shouldThrowWhenAudienceIsNull() {
        Jwt jwt = createJwtWithNullAudience();

        assertThrows(JwtException.class, () -> JwtAudienceValidator.validate(jwt));
    }

    @Test
    void shouldThrowWhenAudienceIsWrong() {
        Jwt jwt = createJwt(List.of("wrong-audience"));

        assertThrows(JwtException.class, () -> JwtAudienceValidator.validate(jwt));
    }

    @Test
    void shouldValidateWhenAudienceContainsExpected() {
        Jwt jwt = createJwt(List.of("person-api", "other-api"));

        assertDoesNotThrow(() -> JwtAudienceValidator.validate(jwt));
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
