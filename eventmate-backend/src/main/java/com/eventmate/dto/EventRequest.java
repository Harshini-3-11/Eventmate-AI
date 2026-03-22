package com.eventmate.dto;

import com.eventmate.entity.Event;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class EventRequest {

    @NotBlank
    private String title;

    private String description;

    @NotNull
    private LocalDateTime eventDate;

    @NotBlank
    private String venue;

    private String address;

    private Event.Category category;

    @NotNull @Min(1)
    private Integer totalCapacity;

    // VIP seating config
    private Integer vipCapacity;       // number of VIP seats

    @Min(0)
    private BigDecimal vipPrice;       // price per VIP seat

    // Normal seating config
    private Integer normalCapacity;    // number of normal seats

    @Min(0)
    private BigDecimal normalPrice;    // price per normal seat

    private Event.Status status;
}
