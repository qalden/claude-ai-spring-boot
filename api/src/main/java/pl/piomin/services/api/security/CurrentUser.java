package pl.piomin.services.api.security;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * Marks a controller method parameter that should be resolved to the authenticated
 * principal's name (the JWT {@code sub} claim).
 *
 * <p>The resolution is handled by {@link CurrentUserArgumentResolver}. Controllers
 * depend only on {@code String}, not on a specific Spring Security token type, so
 * swapping the authentication mechanism (e.g. opaque tokens) requires no controller
 * changes.
 */
@Target(ElementType.PARAMETER)
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface CurrentUser {
}
