package pl.piomin.services.api.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.*;
import pl.piomin.services.api.dto.PageResponse;
import pl.piomin.services.api.dto.ReminderCreateRequest;
import pl.piomin.services.api.dto.ReminderResponse;
import pl.piomin.services.api.dto.ReminderUpdateRequest;
import pl.piomin.services.api.service.ReminderService;

@RestController
@RequestMapping("/reminders")
@Tag(name = "Reminder", description = "Reminder management API")
public class ReminderController {

    static final int MAX_PAGE_SIZE = 100;

    private final ReminderService service;

    public ReminderController(ReminderService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "List reminders owned by the authenticated user (paginated)")
    @ApiResponse(responseCode = "200", description = "Success")
    public PageResponse<ReminderResponse> findAll(
            @ParameterObject @PageableDefault(size = 20) Pageable pageable,
            JwtAuthenticationToken auth) {
        Pageable capped = capPageSize(pageable);
        return PageResponse.from(service.findAll(auth.getName(), capped).map(ReminderResponse::from));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get reminder by ID (only if owned by the authenticated user)")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Reminder found"),
        @ApiResponse(responseCode = "404", description = "Reminder not found")
    })
    public ReminderResponse findById(@PathVariable Long id, JwtAuthenticationToken auth) {
        return ReminderResponse.from(service.findById(auth.getName(), id));
    }

    @GetMapping(params = "personId")
    @Operation(summary = "List reminders for a person owned by the authenticated user (paginated)")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Success"),
        @ApiResponse(responseCode = "404", description = "Person not found")
    })
    public PageResponse<ReminderResponse> findByPerson(
            @RequestParam Long personId,
            @ParameterObject @PageableDefault(size = 20) Pageable pageable,
            JwtAuthenticationToken auth) {
        Pageable capped = capPageSize(pageable);
        return PageResponse.from(service.findByPersonId(auth.getName(), personId, capped).map(ReminderResponse::from));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create a new reminder for a person owned by the authenticated user")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Reminder created"),
        @ApiResponse(responseCode = "400", description = "Invalid input"),
        @ApiResponse(responseCode = "404", description = "Referenced person not found")
    })
    public ReminderResponse create(@Valid @RequestBody ReminderCreateRequest request, JwtAuthenticationToken auth) {
        return ReminderResponse.from(service.create(auth.getName(), request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a reminder owned by the authenticated user")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Reminder updated"),
        @ApiResponse(responseCode = "400", description = "Invalid input"),
        @ApiResponse(responseCode = "404", description = "Reminder not found")
    })
    public ReminderResponse update(@PathVariable Long id, @Valid @RequestBody ReminderUpdateRequest request,
                           JwtAuthenticationToken auth) {
        return ReminderResponse.from(service.update(auth.getName(), id, request));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a reminder owned by the authenticated user")
    @ApiResponses({
        @ApiResponse(responseCode = "204", description = "Reminder deleted"),
        @ApiResponse(responseCode = "404", description = "Reminder not found")
    })
    public void delete(@PathVariable Long id, JwtAuthenticationToken auth) {
        service.delete(auth.getName(), id);
    }

    private static Pageable capPageSize(Pageable pageable) {
        if (pageable.getPageSize() <= MAX_PAGE_SIZE) {
            return pageable;
        }
        return PageRequest.of(pageable.getPageNumber(), MAX_PAGE_SIZE, pageable.getSort());
    }
}
