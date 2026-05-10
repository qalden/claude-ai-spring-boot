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
import pl.piomin.services.api.dto.PersonRequest;
import pl.piomin.services.api.dto.PersonResponse;
import pl.piomin.services.api.service.PersonService;

@RestController
@RequestMapping("/persons")
@Tag(name = "Person", description = "Person management API")
public class PersonController {

    static final int MAX_PAGE_SIZE = 100;

    private final PersonService service;

    public PersonController(PersonService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "List persons owned by the authenticated user (paginated)")
    @ApiResponse(responseCode = "200", description = "Success")
    public PageResponse<PersonResponse> findAll(
            @ParameterObject @PageableDefault(size = 20) Pageable pageable,
            JwtAuthenticationToken auth) {
        Pageable capped = capPageSize(pageable);
        return PageResponse.from(service.findAll(auth.getName(), capped).map(PersonResponse::from));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get person by ID (only if owned by the authenticated user)")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Person found"),
        @ApiResponse(responseCode = "404", description = "Person not found")
    })
    public PersonResponse findById(@PathVariable Long id, JwtAuthenticationToken auth) {
        return PersonResponse.from(service.findById(auth.getName(), id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create a new person owned by the authenticated user")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Person created"),
        @ApiResponse(responseCode = "400", description = "Invalid input")
    })
    public PersonResponse create(@Valid @RequestBody PersonRequest request, JwtAuthenticationToken auth) {
        return PersonResponse.from(service.create(auth.getName(), request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a person owned by the authenticated user")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Person updated"),
        @ApiResponse(responseCode = "400", description = "Invalid input"),
        @ApiResponse(responseCode = "404", description = "Person not found")
    })
    public PersonResponse update(@PathVariable Long id, @Valid @RequestBody PersonRequest request,
                         JwtAuthenticationToken auth) {
        return PersonResponse.from(service.update(auth.getName(), id, request));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a person owned by the authenticated user")
    @ApiResponses({
        @ApiResponse(responseCode = "204", description = "Person deleted"),
        @ApiResponse(responseCode = "404", description = "Person not found"),
        @ApiResponse(responseCode = "409", description = "Person has reminders referencing it; delete reminders first")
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
