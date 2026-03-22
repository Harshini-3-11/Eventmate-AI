package com.eventmate.controller;

import com.eventmate.dto.ApiResponse;
import com.eventmate.dto.SeatResponse;
import com.eventmate.service.SeatService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/seats")
@RequiredArgsConstructor
public class SeatController {

    private final SeatService seatService;

    /** Get all seats for an event — public */
    @GetMapping("/event/{eventId}")
    public ResponseEntity<ApiResponse<List<SeatResponse>>> getSeatsByEvent(@PathVariable Long eventId) {
        return ResponseEntity.ok(ApiResponse.success("Seats fetched", seatService.getSeatsByEvent(eventId)));
    }

    /** Reserve seats while user selects */
    @PostMapping("/reserve")
    public ResponseEntity<ApiResponse<List<SeatResponse>>> reserveSeats(@RequestBody List<Long> seatIds) {
        return ResponseEntity.ok(ApiResponse.success("Seats reserved", seatService.reserveSeats(seatIds)));
    }

    /**
     * Release seats — also called by sendBeacon on tab close.
     * Accepts both application/json and text/plain (sendBeacon may send either).
     * Intentionally public — sendBeacon cannot send auth headers.
     */
    @PostMapping(value = "/release", consumes = { MediaType.APPLICATION_JSON_VALUE, MediaType.TEXT_PLAIN_VALUE, "*/*" })
    public ResponseEntity<ApiResponse<Void>> releaseSeats(@RequestBody List<Long> seatIds) {
        seatService.releaseSeats(seatIds);
        return ResponseEntity.ok(ApiResponse.success("Seats released", null));
    }
}
