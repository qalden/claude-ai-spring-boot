package pl.piomin.services.api.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import pl.piomin.services.api.security.CurrentUserArgumentResolver;

import java.util.List;

/**
 * Registers custom {@link HandlerMethodArgumentResolver}s with Spring MVC.
 * CORS is configured in ApiSecurityConfig via Spring Security's CorsConfigurationSource.
 */
@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    @Override
    public void addArgumentResolvers(List<HandlerMethodArgumentResolver> resolvers) {
        resolvers.add(new CurrentUserArgumentResolver());
    }
}
