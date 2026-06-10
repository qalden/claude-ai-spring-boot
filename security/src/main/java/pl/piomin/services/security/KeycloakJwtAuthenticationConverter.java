package pl.piomin.services.security;

import org.springframework.core.convert.converter.Converter;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;

import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Converts a Keycloak-issued JWT into a {@link JwtAuthenticationToken} whose authorities
 * include scopes (from the standard {@code scope} / {@code scp} claims) and Keycloak
 * realm roles (from {@code realm_access.roles}), each prefixed with {@code ROLE_}.
 *
 * <p>The principal name is set to the JWT subject ({@code sub}), which is what
 * controllers use to scope queries to the calling user.
 */
public class KeycloakJwtAuthenticationConverter implements Converter<Jwt, AbstractAuthenticationToken> {

    private static final String ROLE_PREFIX = "ROLE_";
    private final JwtGrantedAuthoritiesConverter scopesConverter = new JwtGrantedAuthoritiesConverter();

    @Override
    public AbstractAuthenticationToken convert(Jwt jwt) {
        // JWT validation (signature, issuer, expiration, audience) is handled by the JwtDecoder's
        // delegating validator chain (see SecurityConfig#jwtDecoder); no need to re-validate here.
        Collection<GrantedAuthority> authorities = new HashSet<>();
        Collection<GrantedAuthority> scopes = scopesConverter.convert(jwt);
        if (scopes != null) {
            authorities.addAll(scopes);
        }
        authorities.addAll(realmRoles(jwt));
        return new JwtAuthenticationToken(jwt, authorities, jwt.getSubject());
    }

    @SuppressWarnings("unchecked")
    private Set<GrantedAuthority> realmRoles(Jwt jwt) {
        Object claim = jwt.getClaim("realm_access");
        if (!(claim instanceof Map<?, ?> realmAccess)) return Set.of();
        Object rolesObj = ((Map<String, Object>) realmAccess).get("roles");
        if (!(rolesObj instanceof List<?> rolesList)) return Set.of();
        Set<GrantedAuthority> result = new HashSet<>(rolesList.size());
        for (Object role : rolesList) {
            if (role instanceof String name && !name.isBlank()) {
                result.add(new SimpleGrantedAuthority(ROLE_PREFIX + name));
            }
        }
        return result;
    }
}
