package pl.piomin.services.api.security;

import org.springframework.core.MethodParameter;
import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.support.WebDataBinderFactory;
import org.springframework.web.context.request.NativeWebRequest;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import org.springframework.web.method.support.ModelAndViewContainer;

/**
 * Resolves {@code @CurrentUser String} parameters in controller methods by reading
 * {@code Authentication.getName()} from the {@link SecurityContextHolder}.
 *
 * <p>Fails closed: throws {@link AuthenticationCredentialsNotFoundException} when no valid
 * authentication is present, rather than returning null. The security filter chain enforces
 * authentication before any mapped controller path is reached, so in practice this exception
 * path is defence-in-depth against misconfigured security or test code that bypasses filters.
 */
public class CurrentUserArgumentResolver implements HandlerMethodArgumentResolver {

    @Override
    public boolean supportsParameter(MethodParameter parameter) {
        return parameter.hasParameterAnnotation(CurrentUser.class)
            && String.class.equals(parameter.getParameterType());
    }

    @Override
    public Object resolveArgument(MethodParameter parameter,
                                  ModelAndViewContainer mavContainer,
                                  NativeWebRequest webRequest,
                                  WebDataBinderFactory binderFactory) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            throw new AuthenticationCredentialsNotFoundException(
                "No authenticated principal present — request must be authenticated before reaching controller");
        }
        return auth.getName();
    }
}
