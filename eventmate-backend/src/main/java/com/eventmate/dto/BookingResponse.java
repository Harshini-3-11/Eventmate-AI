package com.eventmate.dto;

import com.eventmate.entity.Booking;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class BookingResponse {
    private Long id;
    private Long eventId;
    private String eventTitle;
    private String eventDate;
    private String venue;
    private String seatNumber;
    private Integer numberOfTickets;
    private Booking.Status status;
    private LocalDateTime bookedAt;
    private String userName;
    private String userEmail;
    private PaymentResponse payment;
    private TicketResponse ticket;
}
