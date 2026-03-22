package com.eventmate.repository;

import com.eventmate.entity.Notification;
import com.eventmate.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByUserOrderByCreatedAtDesc(User user);
    List<Notification> findByUserAndIsReadFalse(User user);
    List<Notification> findByScheduledAtBeforeAndIsReadFalse(LocalDateTime dateTime);
}
