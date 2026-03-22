package com.eventmate.dto;

import com.eventmate.entity.Ticket;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class TicketResponse {
    private Long id;
    private String ticketCode;
    private String qrCodeBase64;
    private Ticket.Status status;
    private LocalDateTime issuedAt;
}
