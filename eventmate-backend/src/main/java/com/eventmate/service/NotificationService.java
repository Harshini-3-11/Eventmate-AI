package com.eventmate.service;

import com.eventmate.dto.NotificationResponse;
import com.eventmate.entity.*;
import com.eventmate.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NotificationService {
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;
    private final EventRepository eventRepository;

    public Notification createNotification(User user, String title, String message, Notification.Type type) {
        Notification notification = Notification.builder()
                .user(user).title(title).message(message).type(type).isRead(false)
                .build();
        return notificationRepository.save(notification);
    }

    public List<NotificationResponse> getUserNotifications(String email) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
        return notificationRepository.findByUserOrderByCreatedAtDesc(user).stream()
                .map(this::mapToResponse).collect(Collectors.toList());
    }

    public NotificationResponse markAsRead(Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found"));
        notification.setRead(true);
        return mapToResponse(notificationRepository.save(notification));
    }

    public void markAllAsRead(String email) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
        List<Notification> unread = notificationRepository.findByUserAndIsReadFalse(user);
        unread.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(unread);
    }

    public long getUnreadCount(String email) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
        return notificationRepository.findByUserAndIsReadFalse(user).size();
    }

    @Scheduled(cron = "0 0 9 * * *") // Run every day at 9 AM
    public void sendEventReminders() {
        LocalDateTime tomorrow = LocalDateTime.now().plusDays(1);
        LocalDateTime dayAfter = LocalDateTime.now().plusDays(2);
        List<Event> upcomingEvents = eventRepository.findUpcomingEventsBetween(tomorrow, dayAfter);

        for (Event event : upcomingEvents) {
            List<Booking> confirmedBookings = bookingRepository.findByEvent(event).stream()
                    .filter(b -> b.getStatus() == Booking.Status.CONFIRMED).collect(Collectors.toList());
            for (Booking booking : confirmedBookings) {
                createNotification(booking.getUser(), "Event Reminder",
                        "Reminder: " + event.getTitle() + " is tomorrow at " + event.getVenue() + "!",
                        Notification.Type.EVENT_REMINDER);
            }
        }
    }

    private NotificationResponse mapToResponse(Notification n) {
        return NotificationResponse.builder().id(n.getId()).title(n.getTitle())
                .message(n.getMessage()).type(n.getType()).isRead(n.isRead()).createdAt(n.getCreatedAt()).build();
    }
}
