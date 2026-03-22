package com.eventmate.service;

import com.eventmate.dto.SeatResponse;
import com.eventmate.entity.Event;
import com.eventmate.entity.Seat;
import com.eventmate.entity.Seat.SeatStatus;
import com.eventmate.repository.EventRepository;
import com.eventmate.repository.SeatRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class SeatService {

    private final SeatRepository  seatRepository;
    private final EventRepository eventRepository;

    // Reservation expires after this many minutes
    private static final int RESERVATION_TIMEOUT_MINUTES = 10;

    /** Return ALL seats for an event with current live status */
    public List<SeatResponse> getSeatsByEvent(Long eventId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new RuntimeException("Event not found"));
        return seatRepository.findByEventOrderByTypeAscSeatNumberAsc(event)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    /** Reserve seats — stamp reservedAt so scheduler can expire them */
    @Transactional
    public List<SeatResponse> reserveSeats(List<Long> seatIds) {
        List<Seat> seats = seatRepository.findAllById(seatIds);

        for (Seat seat : seats) {
            if (seat.getStatus() != SeatStatus.AVAILABLE) {
                throw new RuntimeException(
                        "Seat " + seat.getSeatNumber() + " is not available (status: " + seat.getStatus() + ")");
            }
            seat.setStatus(SeatStatus.RESERVED);
            seat.setReservedAt(LocalDateTime.now());   // stamp time
        }
        return seatRepository.saveAll(seats).stream()
                .map(this::mapToResponse).collect(Collectors.toList());
    }

    /** Explicitly release seats — called when user leaves booking page */
    @Transactional
    public void releaseSeats(List<Long> seatIds) {
        if (seatIds == null || seatIds.isEmpty()) return;
        List<Seat> seats = seatRepository.findAllById(seatIds);
        seats.forEach(s -> {
            if (s.getStatus() == SeatStatus.RESERVED) {
                s.setStatus(SeatStatus.AVAILABLE);
                s.setReservedAt(null);
            }
        });
        seatRepository.saveAll(seats);
        log.info("Released {} seats explicitly", seats.size());
    }

    /**
     * Auto-expire seats that have been RESERVED for more than RESERVATION_TIMEOUT_MINUTES.
     * Runs every 2 minutes.
     * This handles cases where:
     *  - User closed browser tab
     *  - Network error prevented the release call
     *  - User navigated away without the beforeunload firing
     */
    @Scheduled(fixedDelay = 120_000)   // every 2 minutes
    @Transactional
    public void expireStaleReservations() {
        LocalDateTime expiry = LocalDateTime.now().minusMinutes(RESERVATION_TIMEOUT_MINUTES);
        List<Seat> stale = seatRepository.findExpiredReservations(expiry);

        if (!stale.isEmpty()) {
            stale.forEach(s -> {
                s.setStatus(SeatStatus.AVAILABLE);
                s.setReservedAt(null);
            });
            seatRepository.saveAll(stale);
            log.info("Auto-released {} stale reserved seats (older than {} mins)",
                    stale.size(), RESERVATION_TIMEOUT_MINUTES);
        }
    }

    public SeatResponse mapToResponse(Seat s) {
        return SeatResponse.builder()
                .id(s.getId())
                .seatNumber(s.getSeatNumber())
                .rowLabel(s.getRowLabel())
                .seatIndex(s.getSeatIndex())
                .type(s.getType())
                .status(s.getStatus())
                .price(s.getPrice())
                .build();
    }
}
