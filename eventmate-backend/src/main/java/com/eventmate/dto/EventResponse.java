package com.eventmate.dto;

import com.eventmate.entity.Event;
import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
public class EventResponse {
    private Long id;
    private String title;
    private String description;
    private LocalDateTime eventDate;
    private String venue;
    private String address;
    private Event.Category category;
    private Integer totalCapacity;
    private Integer availableSeats;

    // VIP
    private Integer vipCapacity;
    private BigDecimal vipPrice;
    private long vipAvailable;

    // Normal
    private Integer normalCapacity;
    private BigDecimal normalPrice;
    private long normalAvailable;

    // Legacy
    private BigDecimal price;

    private String imageUrl;
    private Event.Status status;
    private String organizerName;
    private Long organizerId;
    private LocalDateTime createdAt;
    private Double averageRating;
    private Integer reviewCount;
}
