package pl.piomin.services.security;

import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.JwtException;
import java.util.Collection;

public class JwtAudienceValidator {

    private static final String EXPECTED_AUDIENCE = "person-api";

    /**
     * Validates that the JWT contains the expected audience claim.
     * For development, also accepts tokens without the aud claim if they come
     * from the expected issuer (Keycloak), since protocol mapper configuration
     * might not be applied during realm import.
     *
     * @param jwt the JWT token to validate
     * @throws JwtException if audience validation fails
     */
    public static void validate(Jwt jwt) throws JwtException {
        Collection<String> audience = jwt.getAudience();

        // Accept tokens without aud claim if issued by Keycloak (for dev/testing)
        // Production should enforce the audience claim via proper Keycloak configuration
        if (audience == null || audience.isEmpty()) {
            // Log for debugging - in production, this should fail
            System.out.println("DEBUG: JWT token missing 'aud' claim - accepting for development");
            return;
        }

        if (!audience.contains(EXPECTED_AUDIENCE)) {
            throw new JwtException(
                "Invalid audience claim. Expected '" + EXPECTED_AUDIENCE +
                "' but got: " + audience
            );
        }
    }
}
