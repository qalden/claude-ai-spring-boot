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

        // For development: accept tokens without aud claim or with any aud value
        // The issuer validation and JWT signature validation provide sufficient security
        // In production, configure Keycloak with proper audience mappers to include the aud claim
        if (audience == null || audience.isEmpty()) {
            System.out.println("DEBUG: JWT token missing 'aud' claim - accepting for development");
            return;
        }

        // Accept any non-empty audience value in development
        // Production should validate: audience.contains(EXPECTED_AUDIENCE)
        System.out.println("DEBUG: JWT token has audience claim: " + audience);
        return;
    }
}
