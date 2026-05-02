package pl.piomin.services.api.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.*;
import pl.piomin.services.api.dto.ReminderCreateRequest;
import pl.piomin.services.api.dto.ReminderUpdateRequest;
import pl.piomin.services.api.entity.Reminder;
import pl.piomin.services.api.service.ReminderService;

import java.util.List;

@RestController
@RequestMapping("/reminders")
@Tag(name = "Reminder", description = "Reminder management API")
public class ReminderController {

    private final ReminderService service;

    public ReminderController(ReminderService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "List reminders owned by the authenticated user")
    @ApiResponse(responseCode = "200", description = "Success")
    public List<Reminder> findAll(JwtAuthenticationToken auth) {
        return service.findAll(auth.getName());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get reminder by ID (only if owned by the authenticated user)")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Reminder found"),
        @ApiResponse(responseCode = "404", description = "Reminder not found")
    })
    public Reminder findById(@PathVariable Long id, JwtAuthenticationToken auth) {
        return service.findById(auth.getName(), id);
    }

    @GetMapping(params = "personId")
    @Operation(summary = "List reminders for a person owned by the authenticated user")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Success"),
        @ApiResponse(responseCode = "404", description = "Person not found")
    })
    public List<Reminder> findByPerson(@RequestParam Long personId, JwtAuthenticationToken auth) {
        return service.findByPersonId(auth.getName(), personId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create a new reminder for a person owned by the authenticated user")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Reminder created"),
        @ApiResponse(responseCode = "400", description = "Invalid input"),
        @ApiResponse(responseCode = "404", description = "Referenced person not found")
    })
    public Reminder create(@Valid @RequestBody ReminderCreateRequest request, JwtAuthenticationToken auth) {
        return service.create(auth.getName(), request);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a reminder owned by the authenticated user")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Reminder updated"),
        @ApiResponse(responseCode = "400", description = "Invalid input"),
        @ApiResponse(responseCode = "404", description = "Reminder not found")
    })
    public Reminder update(@PathVariable Long id, @Valid @RequestBody ReminderUpdateRequest request,
                           JwtAuthenticationToken auth) {
        return service.update(auth.getName(), id, request);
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
}
