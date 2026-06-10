package pl.piomin.services.security;

import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;

import java.util.Collection;

/**
 * Validates that a Keycloak-issued JWT carries the expected {@code aud} (audience) claim.
 *
 * <p>Implemented as an {@link OAuth2TokenValidator} so it can be delegated to from the
 * {@code NimbusJwtDecoder} alongside the default issuer/expiry validators. A token whose
 * audience is missing, empty, or does not contain {@value #EXPECTED_AUDIENCE} is rejected,
 * which surfaces as a 401 to the caller.
 */
public class JwtAudienceValidator implements OAuth2TokenValidator<Jwt> {

    static final String EXPECTED_AUDIENCE = "person-api";

    private static final OAuth2Error AUDIENCE_ERROR = new OAuth2Error(
        "invalid_token",
        "The required audience '" + EXPECTED_AUDIENCE + "' is missing",
        null);

    @Override
    public OAuth2TokenValidatorResult validate(Jwt token) {
        if (hasExpectedAudience(token)) {
            return OAuth2TokenValidatorResult.success();
        }
        return OAuth2TokenValidatorResult.failure(AUDIENCE_ERROR);
    }

    static boolean hasExpectedAudience(Jwt jwt) {
        Collection<String> audience = jwt.getAudience();
        return audience != null && audience.contains(EXPECTED_AUDIENCE);
    }
}
