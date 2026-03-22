package com.eventmate.repository;

import com.eventmate.entity.Event;
import com.eventmate.entity.Review;
import com.eventmate.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByEvent(Event event);
    List<Review> findByUser(User user);
    List<Review> findByStatus(Review.Status status);
    Optional<Review> findByUserAndEvent(User user, Event event);
    boolean existsByUserAndEvent(User user, Event event);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.event = :event AND r.status = 'APPROVED'")
    Double getAverageRatingForEvent(@Param("event") Event event);

    @Query("SELECT e, AVG(r.rating) as avg FROM Event e JOIN e.reviews r WHERE r.status = 'APPROVED' GROUP BY e ORDER BY avg DESC")
    List<Object[]> findTopRatedEvents();
}
