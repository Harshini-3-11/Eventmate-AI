package com.eventmate.controller;

import com.eventmate.dto.*;
import com.eventmate.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    /** Step 1 – get QR code to scan before paying */
    @GetMapping("/qr/{bookingId}")
    public ResponseEntity<ApiResponse<PaymentResponse>> getPaymentQR(
            @PathVariable Long bookingId, Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(
                "Payment QR generated",
                paymentService.generatePaymentQR(bookingId, auth.getName())));
    }

    /** Step 2 – confirm / process the payment */
    @PostMapping("/process")
    public ResponseEntity<ApiResponse<PaymentResponse>> processPayment(
            @Valid @RequestBody PaymentRequest request, Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(
                "Payment processed",
                paymentService.processPayment(request, auth.getName())));
    }
}
