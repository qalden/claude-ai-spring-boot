package pl.piomin.services.api.tenancy;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.repository.TenantRepository;

import java.time.Duration;
import java.util.Optional;

/**
 * Caffeine cache for slug → Tenant lookups, used by TenantResolutionFilter.
 *
 * Negative results (slug not found) are NOT cached — a 401 is cheap and we don't
 * want to keep stale "no such tenant" answers when a tenant is created later.
 */
@Component
public class TenantSlugCache {

    private final TenantRepository repository;
    private final Cache<String, Tenant> cache;

    @Autowired
    public TenantSlugCache(TenantRepository repository,
                           @Value("${app.tenant.cache.ttl-seconds:60}") long ttlSeconds,
                           @Value("${app.tenant.cache.max-entries:1024}") long maxEntries) {
        this(repository, Duration.ofSeconds(ttlSeconds), maxEntries);
    }

    TenantSlugCache(TenantRepository repository, Duration ttl, long maxEntries) {
        this.repository = repository;
        this.cache = Caffeine.newBuilder()
            .expireAfterWrite(ttl)
            .maximumSize(maxEntries)
            .build();
    }

    public Optional<Tenant> get(String slug) {
        Tenant cached = cache.getIfPresent(slug);
        if (cached != null) return Optional.of(cached);
        Optional<Tenant> fromDb = repository.findBySlug(slug);
        fromDb.ifPresent(t -> cache.put(slug, t));
        return fromDb;
    }

    public void invalidate(String slug) {
        cache.invalidate(slug);
    }
}
