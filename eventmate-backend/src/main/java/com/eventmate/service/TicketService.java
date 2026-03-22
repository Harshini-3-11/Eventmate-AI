package com.eventmate.service;

import com.eventmate.entity.*;
import com.eventmate.repository.TicketRepository;
import com.eventmate.util.QRCodeUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class TicketService {
    private final TicketRepository ticketRepository;
    private final QRCodeUtil qrCodeUtil;

    public Ticket generateTicket(Booking booking) {
        String ticketCode = "TKT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        String qrData = String.format("EVENT:%s|SEAT:%s|USER:%s|CODE:%s",
                booking.getEvent().getTitle(), booking.getSeatNumber(),
                booking.getUser().getName(), ticketCode);

        String qrCodeBase64 = "";
        try {
            qrCodeBase64 = qrCodeUtil.generateQRCodeBase64(qrData, 300, 300);
        } catch (Exception e) {
            qrCodeBase64 = "QR_GENERATION_ERROR";
        }

        Ticket ticket = Ticket.builder()
                .booking(booking).ticketCode(ticketCode)
                .qrCodeBase64(qrCodeBase64).status(Ticket.Status.VALID)
                .build();
        return ticketRepository.save(ticket);
    }

    public Ticket getTicketByCode(String code) {
        return ticketRepository.findByTicketCode(code).orElseThrow(() -> new RuntimeException("Ticket not found"));
    }
}
