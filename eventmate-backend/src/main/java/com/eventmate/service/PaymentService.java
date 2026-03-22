package com.eventmate.service;

import com.eventmate.dto.*;
import com.eventmate.entity.*;
import com.eventmate.repository.*;
import com.eventmate.util.QRCodeUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository   paymentRepository;
    private final BookingRepository   bookingRepository;
    private final TicketService       ticketService;
    private final NotificationService notificationService;
    private final BookingService      bookingService;
    private final QRCodeUtil          qrCodeUtil;

    // ── Step 1: Generate a payment QR before user pays ───────────────────────
    public PaymentResponse generatePaymentQR(Long bookingId, String userEmail) {

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));
        if (!booking.getUser().getEmail().equals(userEmail))
            throw new RuntimeException("Unauthorized");

        BigDecimal amount = calculateAmount(booking);
        String upiId      = "eventmate@ybl";                 // demo UPI handle
        String upiString  = buildUpiString(upiId, amount, bookingId, booking.getEvent().getTitle());
        String qrBase64   = generateQR(upiString);

        // Return pending payment info with QR — no DB record yet
        return PaymentResponse.builder()
                .amount(amount)
                .upiString(upiString)
                .paymentQrBase64(qrBase64)
                .status(Payment.Status.PENDING)
                .build();
    }

    // ── Step 2: Confirm/process the payment ──────────────────────────────────
    @Transactional
    public PaymentResponse processPayment(PaymentRequest request, String userEmail) {

        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new RuntimeException("Booking not found"));
        if (!booking.getUser().getEmail().equals(userEmail))
            throw new RuntimeException("Unauthorized");
        if (booking.getStatus() == Booking.Status.CONFIRMED)
            throw new RuntimeException("Booking is already confirmed");

        BigDecimal amount = calculateAmount(booking);

        // Simulate payment (90% success)
        boolean success = simulatePayment(request);

        // Build UPI string + QR to attach to response
        String upiString = buildUpiString("eventmate@ybl", amount,
                booking.getId(), booking.getEvent().getTitle());
        String qrBase64  = generateQR(upiString);

        Payment payment = Payment.builder()
                .booking(booking)
                .amount(amount)
                .method(request.getMethod())
                .status(success ? Payment.Status.SUCCESS : Payment.Status.FAILED)
                .paidAt(success ? LocalDateTime.now() : null)
                .build();

        payment = paymentRepository.save(payment);

        if (success) {
            booking.setStatus(Booking.Status.CONFIRMED);
            bookingRepository.save(booking);

            // Mark seats as BOOKED
            bookingService.confirmSeats(booking);

            // Generate e-ticket with QR
            ticketService.generateTicket(booking);

            notificationService.createNotification(
                    booking.getUser(),
                    "🎉 Payment Successful",
                    "Rs." + amount + " paid for '" + booking.getEvent().getTitle()
                    + "'. Your e-ticket is ready in My Tickets.",
                    Notification.Type.PAYMENT_SUCCESS);
        }

        return PaymentResponse.builder()
                .id(payment.getId())
                .amount(payment.getAmount())
                .method(payment.getMethod())
                .status(payment.getStatus())
                .transactionId(payment.getTransactionId())
                .paidAt(payment.getPaidAt())
                .paymentQrBase64(qrBase64)
                .upiString(upiString)
                .build();
    }

    // ── Helpers ──────────────────────────────────────────────────────────────
    private BigDecimal calculateAmount(Booking booking) {
        // Re-calculate from seat types stored in seatNumber label
        // Format: "A1(VIP), C3(NORMAL)"
        BigDecimal total = BigDecimal.ZERO;
        Event event = booking.getEvent();
        String raw = booking.getSeatNumber();

        if (raw != null) {
            for (String part : raw.split(",")) {
                String p = part.trim();
                if (p.contains("(VIP)") && event.getVipPrice() != null) {
                    total = total.add(event.getVipPrice());
                } else if (event.getNormalPrice() != null) {
                    total = total.add(event.getNormalPrice());
                }
            }
        }
        // Fallback
        if (total.compareTo(BigDecimal.ZERO) == 0 && event.getPrice() != null) {
            total = event.getPrice().multiply(BigDecimal.valueOf(booking.getNumberOfTickets()));
        }
        return total;
    }

    private String buildUpiString(String upiId, BigDecimal amount, Long bookingId, String eventTitle) {
        return String.format(
                "upi://pay?pa=%s&pn=EventMate&am=%.2f&cu=INR&tn=Booking%%23%d%%20-%s",
                upiId, amount, bookingId,
                eventTitle.replaceAll("[^a-zA-Z0-9 ]", "").replace(" ", "+"));
    }

    private String generateQR(String text) {
        try {
            return qrCodeUtil.generateQRCodeBase64(text, 300, 300);
        } catch (Exception e) {
            log.error("QR generation failed: {}", e.getMessage());
            return "";
        }
    }

    private boolean simulatePayment(PaymentRequest request) {
        // UPI and Wallet: 95% success; Card: 90% success
        double threshold = (request.getMethod() == Payment.PaymentMethod.CARD) ? 0.10 : 0.05;
        return Math.random() > threshold;
    }
}
