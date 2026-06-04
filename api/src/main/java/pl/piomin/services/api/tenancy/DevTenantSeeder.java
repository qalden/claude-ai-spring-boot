package pl.piomin.services.api.tenancy;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.repository.TenantRepository;

/**
 * Seeds the default tenant in the dev profile.
 *
 * In the dev profile, Flyway is disabled and Hibernate uses create-drop, so V2's
 * INSERT INTO tenant never runs. This runner seeds the default tenant idempotently
 * at startup — if a tenant with slug "default" already exists, it does nothing.
 *
 * This bean runs before the ApplicationReadyEvent that DefaultTenantInitializer listens
 * to, ensuring the default tenant is present when DefaultTenantInitializer tries to cache it.
 */
@Component
@Profile("dev")
public class DevTenantSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DevTenantSeeder.class);

    private final TenantRepository tenantRepository;

    public DevTenantSeeder(TenantRepository tenantRepository) {
        this.tenantRepository = tenantRepository;
    }

    @Override
    public void run(String... args) {
        if (tenantRepository.findBySlug("default").isEmpty()) {
            Tenant tenant = new Tenant("default", "Default Tenant");
            tenantRepository.save(tenant);
            log.info("Dev seed: default tenant created");
        } else {
            log.debug("Dev seed: default tenant already exists — skipping");
        }
    }
}
