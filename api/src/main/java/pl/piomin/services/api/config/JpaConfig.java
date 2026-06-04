package pl.piomin.services.api.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

/**
 * Enables JPA auditing ({@code @CreatedDate}, {@code @LastModifiedDate}) for the
 * application. Always active — the previous {@code @ConditionalOnProperty} guard was
 * semantically wrong (it activated on any value of {@code spring.jpa.hibernate.ddl-auto},
 * including {@code none}) and provided no real isolation.
 *
 * <p>{@code @DataJpaTest} slices import their own inner {@code @EnableJpaAuditing} class
 * (see {@code PersonRepositoryTest.AuditConfig}) to enable auditing within the slice
 * context. Those inner classes remain correct and are not affected by this change.
 */
@Configuration
@EnableJpaAuditing
public class JpaConfig {
}
