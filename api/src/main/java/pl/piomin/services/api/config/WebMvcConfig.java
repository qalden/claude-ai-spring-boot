package pl.piomin.services.api.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import pl.piomin.services.api.security.CurrentUserArgumentResolver;

import java.util.List;

/**
 * Registers custom {@link HandlerMethodArgumentResolver}s with Spring MVC.
 *
 * CORS Configuration Decision
 * Currently not enabled: Browser CORS same-origin policy provides default protection.
 * API assumes requests are same-origin or explicitly allowed by API gateway/proxy.
 * If a SPA frontend is added, enable CORS with:
 *   registry.addMapping("/api/**").allowedOrigins("https://app.example.com")
 *                                   .allowedMethods("GET", "POST", "PUT", "DELETE")
 *                                   .allowCredentials(true);
 */
@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    @Override
    public void addArgumentResolvers(List<HandlerMethodArgumentResolver> resolvers) {
        resolvers.add(new CurrentUserArgumentResolver());
    }
}
