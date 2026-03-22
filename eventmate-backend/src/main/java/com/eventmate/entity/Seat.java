package com.eventmate.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "seats")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Seat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id", nullable = false)
    private Event event;

    @Column(nullable = false)
    private String seatNumber;

    private String rowLabel;
    private Integer seatIndex;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SeatType type;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SeatStatus status;

    @Column(precision = 10, scale = 2, nullable = false)
    private BigDecimal price;

    // When the seat was reserved — used for auto-expiry
    private LocalDateTime reservedAt;

    @Column(updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (status == null) status = SeatStatus.AVAILABLE;
    }

    public enum SeatType   { VIP, NORMAL }
    public enum SeatStatus { AVAILABLE, RESERVED, BOOKED }
}
