package pl.piomin.services.api.config;

import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

/**
 * Enables JPA auditing ({@code @CreatedDate}, {@code @LastModifiedDate}) for the
 * application.
 *
 * <p>The {@code @ConditionalOnMissingBean} guard prevents a
 * {@code BeanDefinitionOverrideException} in {@code @DataJpaTest} slice contexts: slice tests
 * import an inner {@code @EnableJpaAuditing} class which registers {@code jpaAuditingHandler}
 * first; when Spring's component scan later finds this class it skips registration because
 * the bean is already present. In the full application context no such inner class exists so
 * this class unconditionally registers the auditing handler.
 */
@Configuration
@ConditionalOnMissingBean(name = "jpaAuditingHandler")
@EnableJpaAuditing
public class JpaConfig {
}
