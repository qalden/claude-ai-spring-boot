package pl.piomin.services.api.dto;

import java.util.List;
import java.util.Map;

public record PersonBatchResult(
    List<PersonResponse> imported,
    List<DuplicateEntry> duplicates,
    List<InvalidEntry> invalid
) {
    public record DuplicateEntry(int index, String email) {}
    public record InvalidEntry(int index, Map<String, String> errors) {}
}
