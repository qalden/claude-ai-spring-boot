package pl.piomin.services.api.tenancy;

import org.junit.jupiter.api.Test;
import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.test.context.runner.WebApplicationContextRunner;
import pl.piomin.services.api.repository.TenantRepository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

/**
 * Verifies the conditional-loading behaviour of DefaultTenantInitializer.
 *
 * Uses ApplicationContextRunner (via WebApplicationContextRunner) so no Spring Boot
 * application context is started — these tests are purely about bean registration conditions.
 */
class DefaultTenantInitializerConditionsTest {

    private final WebApplicationContextRunner contextRunner = new WebApplicationContextRunner()
        .withBean(TenantRepository.class, () -> mock(TenantRepository.class))
        .withConfiguration(AutoConfigurations.of(DefaultTenantInitializer.class));

    /** Positive: initializer loads when the property is absent (matchIfMissing = true). */
    @Test
    void initializer_loadsWhenPropertyAbsent() {
        contextRunner.run(ctx ->
            assertThat(ctx).hasSingleBean(DefaultTenantInitializer.class));
    }

    /** Positive: initializer loads when the property is explicitly true. */
    @Test
    void initializer_loadsWhenPropertyTrue() {
        contextRunner
            .withPropertyValues("app.tenancy.default-tenant.enabled=true")
            .run(ctx -> assertThat(ctx).hasSingleBean(DefaultTenantInitializer.class));
    }

    /** Negative: initializer does NOT load when the property is false (test-slice knob). */
    @Test
    void initializer_doesNotLoadWhenPropertyFalse() {
        contextRunner
            .withPropertyValues("app.tenancy.default-tenant.enabled=false")
            .run(ctx -> assertThat(ctx).doesNotHaveBean(DefaultTenantInitializer.class));
    }
}
