package pl.piomin.services.api.controller;

import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class PageUtilsTest {

    @Test
    void shouldAllowValidSortFields() {
        Pageable pageable = PageRequest.of(0, 10, Sort.by("id"));
        Set<String> allowedFields = Set.of("id", "name", "createdAt");

        assertDoesNotThrow(() -> PageUtils.capAndValidateSortFields(pageable, allowedFields));
    }

    @Test
    void shouldThrowWhenSortFieldNotAllowed() {
        Pageable pageable = PageRequest.of(0, 10, Sort.by("password"));
        Set<String> allowedFields = Set.of("id", "name", "createdAt");

        assertThrows(IllegalArgumentException.class, () ->
            PageUtils.capAndValidateSortFields(pageable, allowedFields)
        );
    }

    @Test
    void shouldCapsPageSize() {
        Pageable pageable = PageRequest.of(0, 500);  // 500 > max

        Pageable result = PageUtils.capPageSize(pageable);

        assertTrue(result.getPageSize() <= 100);  // MAX_PAGE_SIZE = 100
    }

    @Test
    void shouldAllowEmptySort() {
        Pageable pageable = PageRequest.of(0, 10);  // No sort
        Set<String> allowedFields = Set.of("id");

        assertDoesNotThrow(() -> PageUtils.capAndValidateSortFields(pageable, allowedFields));
    }
}
