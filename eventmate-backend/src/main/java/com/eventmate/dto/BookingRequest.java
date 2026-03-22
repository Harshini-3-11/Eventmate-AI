package com.eventmate.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.util.List;

@Data
public class BookingRequest {
    @NotNull
    private Long eventId;

    // List of seat IDs (from Seat entity) the user wants to book
    private List<Long> seatIds;

    // Fallback: seat numbers as strings
    private List<String> seatNumbers;

    private Integer numberOfTickets;
}
