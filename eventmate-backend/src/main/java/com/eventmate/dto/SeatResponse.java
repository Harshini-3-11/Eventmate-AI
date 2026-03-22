package com.eventmate.dto;

import com.eventmate.entity.Seat.SeatStatus;
import com.eventmate.entity.Seat.SeatType;
import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;

@Data
@Builder
public class SeatResponse {
    private Long id;
    private String seatNumber;
    private String rowLabel;
    private Integer seatIndex;
    private SeatType type;
    private SeatStatus status;
    private BigDecimal price;
}
