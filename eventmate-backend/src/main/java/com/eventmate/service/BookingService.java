package com.eventmate.service;

import com.eventmate.dto.*;
import com.eventmate.entity.*;
import com.eventmate.entity.Seat.SeatStatus;
import com.eventmate.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository   bookingRepository;
    private final EventRepository     eventRepository;
    private final UserRepository      userRepository;
    private final SeatRepository      seatRepository;
    private final NotificationService notificationService;

    @Transactional
    public BookingResponse createBooking(BookingRequest request, String userEmail) {

        User  user  = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Event event = eventRepository.findById(request.getEventId())
                .orElseThrow(() -> new RuntimeException("Event not found"));

        if (event.getAvailableSeats() <= 0)
            throw new RuntimeException("No seats available for this event");
        if (bookingRepository.existsByUserAndEventAndStatusNot(user, event, Booking.Status.CANCELLED))
            throw new RuntimeException("You have already booked this event");

        // ── Resolve seats ──────────────────────────────────────────────────
        List<Seat> chosenSeats;

        if (request.getSeatIds() != null && !request.getSeatIds().isEmpty()) {
            chosenSeats = seatRepository.findAllById(request.getSeatIds());
            if (chosenSeats.size() != request.getSeatIds().size())
                throw new RuntimeException("Some seats not found");
        } else if (request.getSeatNumbers() != null && !request.getSeatNumbers().isEmpty()) {
            chosenSeats = seatRepository.findByEventAndSeatNumberIn(event, request.getSeatNumbers());
            if (chosenSeats.isEmpty())
                throw new RuntimeException("No matching seats found");
        } else {
            int n = request.getNumberOfTickets() != null ? request.getNumberOfTickets() : 1;
            chosenSeats = seatRepository.findByEventAndStatus(event, SeatStatus.AVAILABLE)
                    .stream().limit(n).collect(Collectors.toList());
            if (chosenSeats.size() < n)
                throw new RuntimeException("Not enough seats available");
        }

        // ── Validate seats ─────────────────────────────────────────────────
        // Accept AVAILABLE or RESERVED (reserved by this user via the seat map).
        // Reject only BOOKED (confirmed by someone else).
        for (Seat s : chosenSeats) {
            if (s.getStatus() == SeatStatus.BOOKED) {
                throw new RuntimeException(
                    "Seat " + s.getSeatNumber() + " has already been booked by someone else");
            }
        }

        // ── Mark seats BOOKED directly (skip intermediate RESERVED step) ──
        chosenSeats.forEach(s -> {
            s.setStatus(SeatStatus.BOOKED);
            s.setReservedAt(null);
        });
        seatRepository.saveAll(chosenSeats);

        // ── Build label & price ────────────────────────────────────────────
        String seatLabel = chosenSeats.stream()
                .map(s -> s.getSeatNumber() + "(" + s.getType() + ")")
                .collect(Collectors.joining(", "));

        BigDecimal totalPrice = chosenSeats.stream()
                .map(Seat::getPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // ── Create booking as CONFIRMED immediately ────────────────────────
        // Payment will be processed on the next page
        Booking booking = Booking.builder()
                .user(user)
                .event(event)
                .seatNumber(seatLabel)
                .numberOfTickets(chosenSeats.size())
                .status(Booking.Status.PENDING)
                .build();
        booking = bookingRepository.save(booking);

        // Update available seats count on the event
        event.setAvailableSeats(event.getAvailableSeats() - chosenSeats.size());
        eventRepository.save(event);

        notificationService.createNotification(
                user,
                "Booking Received",
                "Your booking for '" + event.getTitle() + "' is pending payment. Seats: " + seatLabel,
                Notification.Type.BOOKING_CONFIRMATION);

        return mapToResponse(booking);
    }

    // Called by PaymentService after successful payment to mark seats BOOKED
    // (already done above — this is kept for compatibility)
    @Transactional
    public void confirmSeats(Booking booking) {
        // Seats are already BOOKED from createBooking — nothing to do
    }

    // Release seats back to AVAILABLE when booking is cancelled
    @Transactional
    public void releaseSeats(Booking booking) {
        String raw = booking.getSeatNumber();
        if (raw == null) return;
        Event event = booking.getEvent();
        for (String part : raw.split(",")) {
            String seatNum = part.trim().replaceAll("\\(.*\\)", "").trim();
            seatRepository.findByEventAndSeatNumber(event, seatNum).ifPresent(s -> {
                s.setStatus(SeatStatus.AVAILABLE);
                s.setReservedAt(null);
                seatRepository.save(s);
            });
        }
    }

    // ── Queries ────────────────────────────────────────────────────────────
    public List<BookingResponse> getUserBookings(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return bookingRepository.findByUser(user).stream()
                .map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<BookingResponse> getEventBookings(Long eventId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new RuntimeException("Event not found"));
        return bookingRepository.findByEvent(event).stream()
                .map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<BookingResponse> getAllBookings() {
        return bookingRepository.findAll().stream()
                .map(this::mapToResponse).collect(Collectors.toList());
    }

    public BookingResponse getBookingById(Long id) {
        return mapToResponse(bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found")));
    }

    @Transactional
    public BookingResponse cancelBooking(Long id, String userEmail) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found"));
        if (!booking.getUser().getEmail().equals(userEmail))
            throw new RuntimeException("Unauthorized");
        if (booking.getStatus() == Booking.Status.CONFIRMED)
            throw new RuntimeException("Confirmed bookings cannot be cancelled. Contact support.");

        booking.setStatus(Booking.Status.CANCELLED);
        releaseSeats(booking);

        Event event = booking.getEvent();
        event.setAvailableSeats(event.getAvailableSeats() + booking.getNumberOfTickets());
        eventRepository.save(event);

        return mapToResponse(bookingRepository.save(booking));
    }

    // ── Mapper ─────────────────────────────────────────────────────────────
    public BookingResponse mapToResponse(Booking booking) {
        PaymentResponse payRes = null;
        TicketResponse  tikRes = null;

        if (booking.getPayment() != null) {
            Payment p = booking.getPayment();
            payRes = PaymentResponse.builder()
                    .id(p.getId()).amount(p.getAmount())
                    .method(p.getMethod()).status(p.getStatus())
                    .transactionId(p.getTransactionId()).paidAt(p.getPaidAt())
                    .build();
        }
        if (booking.getTicket() != null) {
            Ticket t = booking.getTicket();
            tikRes = TicketResponse.builder()
                    .id(t.getId()).ticketCode(t.getTicketCode())
                    .qrCodeBase64(t.getQrCodeBase64())
                    .status(t.getStatus()).issuedAt(t.getIssuedAt())
                    .build();
        }

        return BookingResponse.builder()
                .id(booking.getId())
                .eventId(booking.getEvent().getId())
                .eventTitle(booking.getEvent().getTitle())
                .eventDate(booking.getEvent().getEventDate().toString())
                .venue(booking.getEvent().getVenue())
                .seatNumber(booking.getSeatNumber())
                .numberOfTickets(booking.getNumberOfTickets())
                .status(booking.getStatus())
                .bookedAt(booking.getBookedAt())
                .userName(booking.getUser().getName())
                .userEmail(booking.getUser().getEmail())
                .payment(payRes)
                .ticket(tikRes)
                .build();
    }
}
