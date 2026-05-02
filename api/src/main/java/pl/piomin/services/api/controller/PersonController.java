package pl.piomin.services.api.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.*;
import pl.piomin.services.api.dto.PersonRequest;
import pl.piomin.services.api.entity.Person;
import pl.piomin.services.api.service.PersonService;

import java.util.List;

@RestController
@RequestMapping("/persons")
@Tag(name = "Person", description = "Person management API")
public class PersonController {

    private final PersonService service;

    public PersonController(PersonService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "List persons owned by the authenticated user")
    @ApiResponse(responseCode = "200", description = "Success")
    public List<Person> findAll(JwtAuthenticationToken auth) {
        return service.findAll(auth.getName());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get person by ID (only if owned by the authenticated user)")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Person found"),
        @ApiResponse(responseCode = "404", description = "Person not found")
    })
    public Person findById(@PathVariable Long id, JwtAuthenticationToken auth) {
        return service.findById(auth.getName(), id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create a new person owned by the authenticated user")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Person created"),
        @ApiResponse(responseCode = "400", description = "Invalid input")
    })
    public Person create(@Valid @RequestBody PersonRequest request, JwtAuthenticationToken auth) {
        return service.create(auth.getName(), request);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a person owned by the authenticated user")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Person updated"),
        @ApiResponse(responseCode = "400", description = "Invalid input"),
        @ApiResponse(responseCode = "404", description = "Person not found")
    })
    public Person update(@PathVariable Long id, @Valid @RequestBody PersonRequest request,
                         JwtAuthenticationToken auth) {
        return service.update(auth.getName(), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a person owned by the authenticated user")
    @ApiResponses({
        @ApiResponse(responseCode = "204", description = "Person deleted"),
        @ApiResponse(responseCode = "404", description = "Person not found")
    })
    public void delete(@PathVariable Long id, JwtAuthenticationToken auth) {
        service.delete(auth.getName(), id);
    }
}
