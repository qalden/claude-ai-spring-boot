package pl.piomin.services.api.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import pl.piomin.services.api.dto.DeviceRequest;
import pl.piomin.services.api.security.CurrentUser;
import pl.piomin.services.api.service.DeviceService;

@RestController
@RequestMapping("/api/v1/devices")
@Tag(name = "Device", description = "Device push-token registration API")
public class DeviceController {

    private final DeviceService deviceService;

    public DeviceController(DeviceService deviceService) {
        this.deviceService = deviceService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Register a device push token for the authenticated user")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Device registered"),
        @ApiResponse(responseCode = "400", description = "Invalid input")
    })
    public void register(@Valid @RequestBody DeviceRequest request,
                         @CurrentUser String userId) {
        deviceService.register(userId, request);
    }

    @DeleteMapping("/{pushToken}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Unregister a device push token for the authenticated user")
    @ApiResponses({
        @ApiResponse(responseCode = "204", description = "Device unregistered"),
        @ApiResponse(responseCode = "404", description = "Device not found")
    })
    public void unregister(@PathVariable String pushToken,
                           @CurrentUser String userId) {
        deviceService.unregister(userId, pushToken);
    }
}
