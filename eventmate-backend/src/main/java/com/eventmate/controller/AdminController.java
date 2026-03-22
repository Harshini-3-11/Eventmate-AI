package com.eventmate.controller;

import com.eventmate.dto.*;
import com.eventmate.entity.Event;
import com.eventmate.repository.*;
import com.eventmate.service.EventService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository    userRepository;
    private final EventRepository   eventRepository;
    private final BookingRepository bookingRepository;
    private final ReviewRepository  reviewRepository;
    private final EventService      eventService;

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<DashboardStats>> getDashboardStats() {
        long approved  = eventRepository.findByStatus(Event.Status.APPROVED).size();
        long pending   = eventRepository.findByStatus(Event.Status.PENDING_APPROVAL).size();
        long cancelled = eventRepository.findByStatus(Event.Status.CANCELLED).size();
        long upcoming  = eventRepository.findByStatus(Event.Status.UPCOMING).size();

        DashboardStats stats = DashboardStats.builder()
                .totalUsers(userRepository.count())
                .totalEvents(eventRepository.count())
                .totalBookings(bookingRepository.count())
                .approvedEvents(approved)
                .pendingEvents(pending)
                .cancelledEvents(cancelled)
                .upcomingEvents(upcoming)
                .build();
        return ResponseEntity.ok(ApiResponse.success("Dashboard stats", stats));
    }

    @GetMapping("/events/all")
    public ResponseEntity<ApiResponse<List<EventResponse>>> getAllEvents() {
        return ResponseEntity.ok(ApiResponse.success("All events", eventService.getAllEventsAdmin()));
    }

    @PutMapping("/events/{id}/approve")
    public ResponseEntity<ApiResponse<EventResponse>> approveEvent(
            @PathVariable Long id, @RequestParam String action) {
        return ResponseEntity.ok(ApiResponse.success("Event updated", eventService.approveEvent(id, action)));
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<List<UserDTO>>> getAllUsers() {
        List<UserDTO> users = userRepository.findAll().stream()
                .map(UserDTO::from)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success("Users fetched", users));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteUser(@PathVariable Long id) {
        userRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.success("User deleted", null));
    }
}
