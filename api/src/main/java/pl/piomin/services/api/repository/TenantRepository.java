package pl.piomin.services.api.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pl.piomin.services.api.entity.Tenant;

import java.util.Optional;

public interface TenantRepository extends JpaRepository<Tenant, Long> {

    Optional<Tenant> findBySlug(String slug);
}
