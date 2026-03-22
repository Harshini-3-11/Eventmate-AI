package com.eventmate.controller;

import com.eventmate.dto.*;
import com.eventmate.service.BookingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {
    private final BookingService bookingService;

    private boolean hasRole(Authentication auth, String role) {
        return auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_" + role));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<BookingResponse>> createBooking(@Valid @RequestBody BookingRequest request, Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success("Booking created", bookingService.createBooking(request, auth.getName())));
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getMyBookings(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success("Bookings fetched", bookingService.getUserBookings(auth.getName())));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<BookingResponse>> getBooking(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Booking fetched", bookingService.getBookingById(id)));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<BookingResponse>> cancelBooking(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success("Booking cancelled", bookingService.cancelBooking(id, auth.getName())));
    }

    @GetMapping("/admin/all")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getAllBookings(Authentication auth) {
        if (!hasRole(auth, "ADMIN"))
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error("Access denied"));
        return ResponseEntity.ok(ApiResponse.success("All bookings", bookingService.getAllBookings()));
    }

    @GetMapping("/event/{eventId}")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getEventBookings(@PathVariable Long eventId, Authentication auth) {
        if (!hasRole(auth, "ADMIN") && !hasRole(auth, "ORGANIZER"))
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error("Access denied"));
        return ResponseEntity.ok(ApiResponse.success("Event bookings", bookingService.getEventBookings(eventId)));
    }
}
