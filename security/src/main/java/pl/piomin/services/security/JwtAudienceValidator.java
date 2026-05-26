package pl.piomin.services.security;

import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.JwtException;
import java.util.Collection;

public class JwtAudienceValidator {

    private static final String EXPECTED_AUDIENCE = "person-api";

    /**
     * Validates that the JWT contains the expected audience claim.
     * Throws JwtException if audience is missing or invalid.
     *
     * @param jwt the JWT token to validate
     * @throws JwtException if audience validation fails
     */
    public static void validate(Jwt jwt) throws JwtException {
        Collection<String> audience = jwt.getAudience();

        if (audience == null || audience.isEmpty()) {
            throw new JwtException("Missing required 'aud' (audience) claim in JWT token");
        }

        if (!audience.contains(EXPECTED_AUDIENCE)) {
            throw new JwtException(
                "Invalid audience claim. Expected '" + EXPECTED_AUDIENCE +
                "' but got: " + audience
            );
        }
    }
}
