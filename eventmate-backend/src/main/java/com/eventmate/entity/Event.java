package com.eventmate.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "events")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Event {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    private LocalDateTime eventDate;
    private String venue;
    private String address;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private Category category;

    private Integer totalCapacity;
    private Integer availableSeats;

    private Integer vipCapacity;
    @Column(precision = 10, scale = 2)
    private BigDecimal vipPrice;
    private Integer vipAvailable;

    private Integer normalCapacity;
    @Column(precision = 10, scale = 2)
    private BigDecimal normalPrice;
    private Integer normalAvailable;

    @Column(precision = 10, scale = 2)
    private BigDecimal price;

    private String imageUrl;

    @Enumerated(EnumType.STRING)
    @Column(columnDefinition = "VARCHAR(30)")   // ← VARCHAR not ENUM, accepts any value
    private Status status;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "organizer_id")
    private User organizer;

    @OneToMany(mappedBy = "event", cascade = CascadeType.ALL)
    private List<Booking> bookings;

    @OneToMany(mappedBy = "event", cascade = CascadeType.ALL)
    private List<Review> reviews;

    @OneToMany(mappedBy = "event", cascade = CascadeType.ALL)
    private List<Seat> seats;

    @Column(updatable = false)
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (status == null) status = Status.PENDING_APPROVAL;
    }

    @PreUpdate
    protected void onUpdate() { updatedAt = LocalDateTime.now(); }

    public enum Category { MUSIC, TECH, SPORTS, ART, FOOD, BUSINESS, EDUCATION, OTHER }
    public enum Status   { PENDING_APPROVAL, APPROVED, UPCOMING, ONGOING, COMPLETED, CANCELLED }
}
