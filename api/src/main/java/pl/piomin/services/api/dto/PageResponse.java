package pl.piomin.services.api.dto;

import org.springframework.data.domain.Page;

import java.util.List;

/**
 * Framework-agnostic pagination envelope returned by list endpoints.
 * Decouples clients from Spring's {@code PageImpl} JSON shape, which can change
 * between Spring Data releases.
 *
 * @param content       items on the current page
 * @param page          zero-based page index
 * @param size          requested page size
 * @param totalElements total number of elements across all pages
 * @param totalPages    total number of pages
 */
public record PageResponse<T>(
    List<T> content,
    int page,
    int size,
    long totalElements,
    int totalPages
) {
    public static <T> PageResponse<T> from(Page<T> springPage) {
        return new PageResponse<>(
            springPage.getContent(),
            springPage.getNumber(),
            springPage.getSize(),
            springPage.getTotalElements(),
            springPage.getTotalPages()
        );
    }
}
