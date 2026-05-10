package pl.piomin.services.api.tenancy;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import pl.piomin.services.api.entity.Tenant;
import pl.piomin.services.api.repository.TenantRepository;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * Unit tests for DevTenantSeeder idempotency.
 */
@ExtendWith(MockitoExtension.class)
class DevTenantSeederTest {

    @Mock
    private TenantRepository tenantRepository;

    @InjectMocks
    private DevTenantSeeder seeder;

    /** Positive: when no default tenant exists, it is created exactly once. */
    @Test
    void run_noExistingTenant_savesDefaultTenant() throws Exception {
        when(tenantRepository.findBySlug("default")).thenReturn(Optional.empty());

        seeder.run();

        ArgumentCaptor<Tenant> captor = ArgumentCaptor.forClass(Tenant.class);
        verify(tenantRepository, times(1)).save(captor.capture());
        Tenant saved = captor.getValue();
        assertThat(saved.getSlug()).isEqualTo("default");
        assertThat(saved.getName()).isEqualTo("Default Tenant");
    }

    /** Negative (idempotent): when the default tenant already exists, no save is issued. */
    @Test
    void run_existingTenant_doesNotSave() throws Exception {
        Tenant existing = TenantTestSupport.transientTenantWithId(1L);
        when(tenantRepository.findBySlug("default")).thenReturn(Optional.of(existing));

        seeder.run();

        verify(tenantRepository, never()).save(any());
    }
}
