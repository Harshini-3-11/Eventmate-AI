package com.eventmate.repository;

import com.eventmate.entity.Booking;
import com.eventmate.entity.Event;
import com.eventmate.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByUser(User user);
    List<Booking> findByEvent(Event event);
    Optional<Booking> findByUserAndEvent(User user, Event event);
    List<Booking> findByStatus(Booking.Status status);
    boolean existsByUserAndEvent(User user, Event event);
    boolean existsByUserAndEventAndStatusNot(User user, Event event, Booking.Status status);
}
