package com.eventmate.dto;

import com.eventmate.entity.Review;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class ReviewResponse {
    private Long id;
    private Long eventId;
    private String eventTitle;
    private Long userId;
    private String userName;
    private Integer rating;
    private String comment;
    private Review.Status status;
    private LocalDateTime createdAt;
}
