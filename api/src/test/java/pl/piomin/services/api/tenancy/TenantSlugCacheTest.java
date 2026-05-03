package pl.piomin.services.api.tenancy;

import org.junit.jupiter.api.Test;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.repository.TenantRepository;

import java.time.Duration;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;
import static pl.piomin.services.api.tenancy.TenantTestSupport.transientTenantWithId;

class TenantSlugCacheTest {

    private final TenantRepository repo = mock(TenantRepository.class);
    private final TenantSlugCache cache = new TenantSlugCache(repo, Duration.ofSeconds(60), 16);

    @Test
    void get_unknownSlug_returnsEmpty() {
        when(repo.findBySlug("nope")).thenReturn(Optional.empty());

        assertThat(cache.get("nope")).isEmpty();
    }

    @Test
    void get_knownSlug_returnsTenant() {
        Tenant t = transientTenantWithId(1L);
        when(repo.findBySlug("default")).thenReturn(Optional.of(t));

        assertThat(cache.get("default")).contains(t);
    }

    @Test
    void get_secondCall_doesNotHitRepository() {
        Tenant t = transientTenantWithId(1L);
        when(repo.findBySlug("default")).thenReturn(Optional.of(t));

        cache.get("default");
        cache.get("default");

        verify(repo, times(1)).findBySlug("default");
    }

    @Test
    void invalidate_forcesReload() {
        Tenant t = transientTenantWithId(1L);
        when(repo.findBySlug("default")).thenReturn(Optional.of(t));

        cache.get("default");
        cache.invalidate("default");
        cache.get("default");

        verify(repo, times(2)).findBySlug("default");
    }
}
