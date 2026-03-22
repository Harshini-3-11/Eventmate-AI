package com.eventmate.dto;

import com.eventmate.entity.Notification;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class NotificationResponse {
    private Long id;
    private String title;
    private String message;
    private Notification.Type type;
    private boolean isRead;
    private LocalDateTime createdAt;
}
