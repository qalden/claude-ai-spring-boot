package pl.piomin.services.api.controller;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.util.Set;

/**
 * Shared pagination utilities for controllers.
 */
final class PageUtils {

    static final int MAX_PAGE_SIZE = 100;

    public static final Set<String> ALLOWED_PERSON_SORT_FIELDS = Set.of(
        "id", "createdAt", "updatedAt", "name", "phone"
    );

    public static final Set<String> ALLOWED_REMINDER_SORT_FIELDS = Set.of(
        "id", "createdAt", "updatedAt", "description", "status"
    );

    private PageUtils() {}

    /**
     * Returns the given {@code pageable} unchanged when its page size is at or below
     * {@link #MAX_PAGE_SIZE}; otherwise returns a new {@link Pageable} capped at
     * {@link #MAX_PAGE_SIZE}, preserving the page number and sort.
     */
    static Pageable capPageSize(Pageable pageable) {
        if (pageable.getPageSize() <= MAX_PAGE_SIZE) {
            return pageable;
        }
        return PageRequest.of(pageable.getPageNumber(), MAX_PAGE_SIZE, pageable.getSort());
    }

    public static Pageable capAndValidateSortFields(Pageable pageable, Set<String> allowedFields) {
        if (pageable.getSort().isEmpty()) {
            return pageable;
        }

        for (Sort.Order order : pageable.getSort()) {
            if (!allowedFields.contains(order.getProperty())) {
                throw new IllegalArgumentException(
                    "Sort by '" + order.getProperty() + "' is not allowed. " +
                    "Allowed fields: " + allowedFields
                );
            }
        }
        return pageable;
    }
}
