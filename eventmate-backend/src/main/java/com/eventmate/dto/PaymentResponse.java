package com.eventmate.dto;

import com.eventmate.entity.Payment;
import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
public class PaymentResponse {
    private Long id;
    private BigDecimal amount;
    private Payment.PaymentMethod method;
    private Payment.Status status;
    private String transactionId;
    private LocalDateTime paidAt;

    // QR code for UPI payment (base64 PNG)
    private String paymentQrBase64;

    // UPI deep-link string
    private String upiString;
}
