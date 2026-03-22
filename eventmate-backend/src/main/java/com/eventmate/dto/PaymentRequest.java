package com.eventmate.dto;

import com.eventmate.entity.Payment;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class PaymentRequest {
    @NotNull private Long bookingId;
    @NotNull private Payment.PaymentMethod method;
    private String cardNumber;
    private String upiId;
    private String walletId;
}
