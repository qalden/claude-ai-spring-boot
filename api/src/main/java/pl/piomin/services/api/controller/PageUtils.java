package pl.piomin.services.api.controller;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

/**
 * Shared pagination utilities for controllers.
 */
final class PageUtils {

    static final int MAX_PAGE_SIZE = 100;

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
}
