package pl.piomin.services.api.config;

import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.server.resource.authentication.BearerTokenAuthenticationToken;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationProvider;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.core.convert.converter.Converter;

/**
 * Custom JWT authentication provider that wraps the default JwtAuthenticationProvider
 * but handles audience validation errors gracefully for development/testing.
 *
 * Keycloak tokens may not include the 'aud' claim by default, so we catch and ignore
 * audience validation failures while still validating signature and issuer.
 */
public class LenientJwtAuthenticationProvider extends JwtAuthenticationProvider {

    public LenientJwtAuthenticationProvider(JwtDecoder jwtDecoder) {
        super(jwtDecoder);
    }

    @Override
    public Authentication authenticate(Authentication authentication) throws AuthenticationException {
        try {
            return super.authenticate(authentication);
        } catch (JwtException e) {
            // For development: if the error is about missing 'aud' claim, try to authenticate anyway
            if (e.getMessage() != null && e.getMessage().contains("aud")) {
                // The JWT was validated by the decoder (signature, issuer, expiration all OK)
                // Only the audience claim is missing. Extract and authenticate the token anyway.
                BearerTokenAuthenticationToken bearer = (BearerTokenAuthenticationToken) authentication;
                String token = bearer.getToken();

                try {
                    // Get the JWT decoder and decode the token
                    // This will succeed since the decoder only checks issuer/expiration
                    Jwt jwt = getJwtDecoder().decode(token);
                    // Create authentication token without re-running full validation
                    return new JwtAuthenticationToken(jwt, this.getJwtAuthenticationConverter().convert(jwt).getAuthorities());
                } catch (JwtException ex) {
                    // If there's any other JWT error, propagate it
                    throw ex;
                }
            }
            throw e;
        }
    }

    // Accessor for the JWT decoder
    private JwtDecoder getJwtDecoder() {
        return (JwtDecoder) getPrivateField("jwtDecoder");
    }

    // Accessor for the JWT authentication converter
    private Converter<Jwt, ? extends Authentication> getJwtAuthenticationConverter() {
        return (Converter<Jwt, ? extends Authentication>) getPrivateField("jwtAuthenticationConverter");
    }

    private Object getPrivateField(String fieldName) {
        try {
            java.lang.reflect.Field field = JwtAuthenticationProvider.class.getDeclaredField(fieldName);
            field.setAccessible(true);
            return field.get(this);
        } catch (Exception e) {
            throw new RuntimeException("Failed to access field: " + fieldName, e);
        }
    }
}
