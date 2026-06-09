package pl.piomin.services.api.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public record PersonBatchRequest(
    @NotNull(message = "Persons list is required")
    @Size(min = 1, max = 500, message = "Must import between 1 and 500 persons")
    List<@Valid PersonRequest> persons
) {}
