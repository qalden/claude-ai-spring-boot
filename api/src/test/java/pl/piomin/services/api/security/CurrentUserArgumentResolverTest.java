package pl.piomin.services.api.security;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.core.MethodParameter;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.lang.reflect.Method;
import java.util.ArrayList;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Unit tests for {@link CurrentUserArgumentResolver}.
 *
 * Positive path: authentication present in SecurityContextHolder → returns principal name.
 * Negative path: no authentication → returns null (security filter chain prevents this in
 * production; null indicates an unauthenticated context, e.g. a pre-auth request window).
 */
class CurrentUserArgumentResolverTest {

    private final CurrentUserArgumentResolver resolver = new CurrentUserArgumentResolver();

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    // ---- supportsParameter ------------------------------------------------

    @Test
    void supportsParameter_annotatedStringParam_returnsTrue() throws Exception {
        MethodParameter param = methodParam("annotatedStringParam", String.class);
        assertThat(resolver.supportsParameter(param)).isTrue();
    }

    @Test
    void supportsParameter_unannotatedStringParam_returnsFalse() throws Exception {
        MethodParameter param = methodParam("unannotatedStringParam", String.class);
        assertThat(resolver.supportsParameter(param)).isFalse();
    }

    @Test
    void supportsParameter_annotatedNonStringParam_returnsFalse() throws Exception {
        MethodParameter param = methodParam("annotatedLongParam", Long.class);
        assertThat(resolver.supportsParameter(param)).isFalse();
    }

    // ---- resolveArgument --------------------------------------------------

    @Test
    void resolveArgument_authPresent_returnsPrincipalName() throws Exception {
        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken("alice", null, new ArrayList<>());
        SecurityContextHolder.getContext().setAuthentication(auth);

        MethodParameter param = methodParam("annotatedStringParam", String.class);
        Object result = resolver.resolveArgument(param, null, null, null);

        assertThat(result).isEqualTo("alice");
    }

    @Test
    void resolveArgument_noAuthentication_returnsNull() throws Exception {
        // SecurityContextHolder has no authentication set (cleared in @AfterEach)
        MethodParameter param = methodParam("annotatedStringParam", String.class);
        Object result = resolver.resolveArgument(param, null, null, null);

        assertThat(result).isNull();
    }

    @Test
    void resolveArgument_anonymousAuthentication_returnsNull() throws Exception {
        // Anonymous authentication has isAuthenticated() == false when using
        // AnonymousAuthenticationToken; simulate with a non-authenticated token.
        SecurityContextHolder.getContext().setAuthentication(
            new UsernamePasswordAuthenticationToken(null, null) {
                @Override
                public boolean isAuthenticated() {
                    return false;
                }
            });

        MethodParameter param = methodParam("annotatedStringParam", String.class);
        Object result = resolver.resolveArgument(param, null, null, null);

        assertThat(result).isNull();
    }

    // ---- helpers ----------------------------------------------------------

    private static MethodParameter methodParam(String methodName, Class<?> paramType) throws Exception {
        Method m = Fixture.class.getDeclaredMethod(methodName, paramType);
        return new MethodParameter(m, 0);
    }

    /** Fixture class whose methods mirror controller parameter patterns. */
    @SuppressWarnings("unused")
    static class Fixture {
        void annotatedStringParam(@CurrentUser String userId) {}
        void unannotatedStringParam(String userId) {}
        void annotatedLongParam(@CurrentUser Long id) {}
    }
}
