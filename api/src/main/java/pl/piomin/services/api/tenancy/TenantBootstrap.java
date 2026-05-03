package pl.piomin.services.api.tenancy;

import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Configuration;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.repository.TenantRepository;

/**
 * Verifies on startup that the {@code default} tenant slug exists in the DB.
 * Runs only when {@code spring.flyway.enabled=true} (production / Flyway-backed envs);
 * disabled for slice tests and dev profiles where the schema is created via Hibernate.
 */
@Configuration
@ConditionalOnProperty(name = "spring.flyway.enabled", havingValue = "true", matchIfMissing = true)
public class TenantBootstrap {

    private static final Logger log = LoggerFactory.getLogger(TenantBootstrap.class);

    private final TenantRepository repository;

    public TenantBootstrap(TenantRepository repository) {
        this.repository = repository;
    }

    @PostConstruct
    public void verifyDefaultTenantExists() {
        Tenant defaultTenant = repository.findBySlug("default")
            .orElseThrow(() -> new IllegalStateException(
                "Default tenant not found — ensure V2 migration has run"));
        log.info("Default tenant present: id={}, slug={}",
            defaultTenant.getId(), defaultTenant.getSlug());
    }
}
