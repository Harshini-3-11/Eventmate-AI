package com.eventmate.repository;

import com.eventmate.entity.Event;
import com.eventmate.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface EventRepository extends JpaRepository<Event, Long> {
    List<Event> findByOrganizer(User organizer);
    List<Event> findByCategory(Event.Category category);
    List<Event> findByStatus(Event.Status status);
    List<Event> findByTitleContainingIgnoreCase(String title);

    @Query("SELECT e FROM Event e WHERE e.eventDate BETWEEN :start AND :end AND e.status = 'UPCOMING'")
    List<Event> findUpcomingEventsBetween(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("SELECT e FROM Event e WHERE (:category IS NULL OR e.category = :category) AND (:status IS NULL OR e.status = :status)")
    List<Event> findByFilters(@Param("category") Event.Category category, @Param("status") Event.Status status);
}
