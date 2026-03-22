package com.eventmate.controller;

import com.eventmate.dto.*;
import com.eventmate.entity.Event;
import com.eventmate.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class EventController {
    private final EventService eventService;
    private final FileStorageService fileStorageService;

    private boolean hasRole(Authentication auth, String role) {
        return auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_" + role));
    }

    @GetMapping("/events/public/all")
    public ResponseEntity<ApiResponse<List<EventResponse>>> getAllEvents() {
        return ResponseEntity.ok(ApiResponse.success("Events fetched", eventService.getAllEvents()));
    }

    @GetMapping("/events/public/{id}")
    public ResponseEntity<ApiResponse<EventResponse>> getEvent(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Event fetched", eventService.getEventById(id)));
    }

    @GetMapping("/events/public/search")
    public ResponseEntity<ApiResponse<List<EventResponse>>> search(@RequestParam String q) {
        return ResponseEntity.ok(ApiResponse.success("Search results", eventService.searchEvents(q)));
    }

    @GetMapping("/events/public/category/{category}")
    public ResponseEntity<ApiResponse<List<EventResponse>>> byCategory(@PathVariable Event.Category category) {
        return ResponseEntity.ok(ApiResponse.success("Events by category", eventService.getEventsByCategory(category)));
    }

    @PostMapping("/events")
    public ResponseEntity<ApiResponse<EventResponse>> createEvent(@Valid @RequestBody EventRequest request, Authentication auth) {
        if (!hasRole(auth, "ORGANIZER") && !hasRole(auth, "ADMIN"))
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error("Access denied"));
        return ResponseEntity.ok(ApiResponse.success("Event created", eventService.createEvent(request, auth.getName())));
    }

    @PutMapping("/events/{id}")
    public ResponseEntity<ApiResponse<EventResponse>> updateEvent(@PathVariable Long id, @Valid @RequestBody EventRequest request, Authentication auth) {
        if (!hasRole(auth, "ORGANIZER") && !hasRole(auth, "ADMIN"))
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error("Access denied"));
        return ResponseEntity.ok(ApiResponse.success("Event updated", eventService.updateEvent(id, request)));
    }

    @PostMapping("/events/{id}/image")
    public ResponseEntity<ApiResponse<EventResponse>> uploadImage(@PathVariable Long id, @RequestParam("file") MultipartFile file, Authentication auth) throws Exception {
        if (!hasRole(auth, "ORGANIZER") && !hasRole(auth, "ADMIN"))
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error("Access denied"));
        String imageUrl = fileStorageService.storeFile(file);
        return ResponseEntity.ok(ApiResponse.success("Image uploaded", eventService.updateEventImage(id, imageUrl)));
    }

    @DeleteMapping("/events/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteEvent(@PathVariable Long id, Authentication auth) {
        if (!hasRole(auth, "ADMIN") && !hasRole(auth, "ORGANIZER"))
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error("Access denied"));
        eventService.deleteEvent(id);
        return ResponseEntity.ok(ApiResponse.success("Event deleted", null));
    }

    @GetMapping("/organizer/events")
    public ResponseEntity<ApiResponse<List<EventResponse>>> getMyEvents(Authentication auth) {
        if (!hasRole(auth, "ORGANIZER") && !hasRole(auth, "ADMIN"))
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error("Access denied"));
        return ResponseEntity.ok(ApiResponse.success("My events", eventService.getEventsByOrganizer(auth.getName())));
    }
}
