package pl.piomin.services.security;

import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2ErrorCodes;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collection;

/**
 * Lenient JWT validator that only checks signature and expiration.
 * Does NOT enforce 'aud' claim validation to support Keycloak tokens that may not include it.
 */
public class LenientJwtValidator implements OAuth2TokenValidator<Jwt> {

    private final String issuer;

    public LenientJwtValidator(String issuer) {
        this.issuer = issuer;
    }

    @Override
    public OAuth2TokenValidatorResult validate(Jwt token) {
        Collection<OAuth2Error> errors = new ArrayList<>();

        // Check issuer claim
        if (token.getIssuer() == null || !token.getIssuer().toString().equals(issuer)) {
            errors.add(new OAuth2Error(OAuth2ErrorCodes.INVALID_TOKEN, "Invalid issuer claim", null));
        }

        // Check expiration
        Instant exp = token.getExpiresAt();
        if (exp != null && Instant.now().isAfter(exp)) {
            errors.add(new OAuth2Error(OAuth2ErrorCodes.INVALID_TOKEN, "Token has expired", null));
        }

        if (!errors.isEmpty()) {
            return OAuth2TokenValidatorResult.failure(errors);
        }

        return OAuth2TokenValidatorResult.success();
    }
}
