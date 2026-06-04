package pl.piomin.services.security;

import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.oauth2.jwt.Jwt;

import java.time.Instant;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class KeycloakJwtAuthenticationConverterTest {

    private final KeycloakJwtAuthenticationConverter converter = new KeycloakJwtAuthenticationConverter();

    private Jwt.Builder baseJwt() {
        return Jwt.withTokenValue("token")
            .header("alg", "RS256")
            .issuedAt(Instant.now())
            .expiresAt(Instant.now().plusSeconds(60))
            .subject("user-123")
            .audience(List.of("person-api"));
    }

    @Test
    void convert_jwtWithRealmRoles_mapsToRolePrefixedAuthorities() {
        Jwt jwt = baseJwt()
            .claim("realm_access", Map.of("roles", List.of("admin", "user")))
            .build();

        AbstractAuthenticationToken auth = converter.convert(jwt);

        assertThat(auth.getAuthorities())
            .extracting(Object::toString)
            .contains("ROLE_admin", "ROLE_user");
        assertThat(auth.getName()).isEqualTo("user-123");
    }

    @Test
    void convert_jwtWithScopes_mapsToScopeAuthorities() {
        Jwt jwt = baseJwt()
            .claim("scope", "read write")
            .build();

        AbstractAuthenticationToken auth = converter.convert(jwt);

        assertThat(auth.getAuthorities())
            .extracting(Object::toString)
            .contains("SCOPE_read", "SCOPE_write");
    }

    @Test
    void convert_jwtWithoutRealmAccess_returnsNoRealmRoles() {
        Jwt jwt = baseJwt().build();

        AbstractAuthenticationToken auth = converter.convert(jwt);

        assertThat(auth.getAuthorities())
            .extracting(Object::toString)
            .noneMatch(a -> a.startsWith("ROLE_"));
    }

    @Test
    void convert_realmAccessMissingRolesField_returnsNoRealmRoles() {
        Jwt jwt = baseJwt()
            .claim("realm_access", Map.of("other", "value"))
            .build();

        AbstractAuthenticationToken auth = converter.convert(jwt);

        assertThat(auth.getAuthorities())
            .extracting(Object::toString)
            .noneMatch(a -> a.startsWith("ROLE_"));
    }

    @Test
    void convert_principalNameIsSubject() {
        Jwt jwt = baseJwt().subject("alice").build();

        AbstractAuthenticationToken auth = converter.convert(jwt);

        assertThat(auth.getName()).isEqualTo("alice");
    }

    @Test
    void convert_blankRoleStringIsIgnored() {
        Jwt jwt = baseJwt()
            .claim("realm_access", Map.of("roles", List.of("admin", "", "  ")))
            .build();

        AbstractAuthenticationToken auth = converter.convert(jwt);

        assertThat(auth.getAuthorities())
            .extracting(Object::toString)
            .containsExactly("ROLE_admin");
    }
}
