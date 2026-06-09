package pl.piomin.services.api.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import pl.piomin.services.api.dto.PageResponse;
import pl.piomin.services.api.dto.ReminderCreateRequest;
import pl.piomin.services.api.dto.ReminderResponse;
import pl.piomin.services.api.dto.ReminderUpdateRequest;
import pl.piomin.services.api.dto.SnoozeRequest;
import pl.piomin.services.api.security.CurrentUser;
import pl.piomin.services.api.service.ReminderService;

@RestController
@RequestMapping("/api/v1/reminders")
@Tag(name = "Reminder", description = "Reminder management API")
public class ReminderController {

    private final ReminderService service;

    public ReminderController(ReminderService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "List reminders owned by the authenticated user (paginated)")
    @ApiResponse(responseCode = "200", description = "Success")
    public PageResponse<ReminderResponse> findAll(
            @ParameterObject @PageableDefault(size = 20) Pageable pageable,
            @CurrentUser String userId) {
        pageable = PageUtils.capAndValidateSortFields(pageable, PageUtils.ALLOWED_REMINDER_SORT_FIELDS);
        Pageable capped = PageUtils.capPageSize(pageable);
        return PageResponse.from(service.findAll(userId, capped).map(ReminderResponse::from));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get reminder by ID (only if owned by the authenticated user)")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Reminder found"),
        @ApiResponse(responseCode = "404", description = "Reminder not found")
    })
    public ReminderResponse findById(@PathVariable Long id, @CurrentUser String userId) {
        return ReminderResponse.from(service.findById(userId, id));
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
            @CurrentUser String userId) {
        Pageable capped = PageUtils.capPageSize(pageable);
        return PageResponse.from(service.findByPersonId(userId, personId, capped).map(ReminderResponse::from));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create a new reminder for a person owned by the authenticated user")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Reminder created"),
        @ApiResponse(responseCode = "400", description = "Invalid input"),
        @ApiResponse(responseCode = "404", description = "Referenced person not found")
    })
    public ReminderResponse create(@Valid @RequestBody ReminderCreateRequest request, @CurrentUser String userId) {
        return ReminderResponse.from(service.create(userId, request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a reminder owned by the authenticated user")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Reminder updated"),
        @ApiResponse(responseCode = "400", description = "Invalid input"),
        @ApiResponse(responseCode = "404", description = "Reminder not found"),
        @ApiResponse(responseCode = "422", description = "Invalid state-machine transition (e.g. reverting to PENDING)")
    })
    public ReminderResponse update(@PathVariable Long id, @Valid @RequestBody ReminderUpdateRequest request,
                           @CurrentUser String userId) {
        return ReminderResponse.from(service.update(userId, id, request));
    }

    @PostMapping("/{id}/snooze")
    @Operation(summary = "Snooze a reminder to a future time")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Reminder snoozed"),
        @ApiResponse(responseCode = "400", description = "Invalid input (e.g. snoozedUntil is not in the future)"),
        @ApiResponse(responseCode = "404", description = "Reminder not found"),
        @ApiResponse(responseCode = "422", description = "Invalid state (e.g. reminder is not PENDING)")
    })
    public ReminderResponse snooze(@PathVariable Long id, @Valid @RequestBody SnoozeRequest request,
                                   @CurrentUser String userId) {
        return ReminderResponse.from(service.snooze(userId, id, request));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a reminder owned by the authenticated user")
    @ApiResponses({
        @ApiResponse(responseCode = "204", description = "Reminder deleted"),
        @ApiResponse(responseCode = "404", description = "Reminder not found")
    })
    public void delete(@PathVariable Long id, @CurrentUser String userId) {
        service.delete(userId, id);
    }

}
