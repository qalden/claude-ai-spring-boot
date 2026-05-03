package pl.piomin.services.api.tenancy;

import org.junit.jupiter.api.Test;
import pl.piomin.services.api.repository.TenantRepository;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static pl.piomin.services.api.tenancy.TenantTestSupport.transientTenantWithId;

class TenantBootstrapTest {

    private final TenantRepository repo = mock(TenantRepository.class);

    @Test
    void onStart_defaultTenantPresent_succeeds() {
        when(repo.findBySlug("default")).thenReturn(Optional.of(transientTenantWithId(1L)));
        TenantBootstrap bootstrap = new TenantBootstrap(repo);

        assertThatCode(bootstrap::verifyDefaultTenantExists).doesNotThrowAnyException();
    }

    @Test
    void onStart_defaultTenantMissing_throws() {
        when(repo.findBySlug("default")).thenReturn(Optional.empty());
        TenantBootstrap bootstrap = new TenantBootstrap(repo);

        assertThatThrownBy(bootstrap::verifyDefaultTenantExists)
            .isInstanceOf(IllegalStateException.class)
            .hasMessageContainingAll("Default tenant", "V2 migration");
    }
}
