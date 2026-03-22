package com.eventmate.repository;

import com.eventmate.entity.Event;
import com.eventmate.entity.Seat;
import com.eventmate.entity.Seat.SeatStatus;
import com.eventmate.entity.Seat.SeatType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface SeatRepository extends JpaRepository<Seat, Long> {

    List<Seat> findByEventOrderByTypeAscSeatNumberAsc(Event event);
    List<Seat> findByEventAndType(Event event, SeatType type);
    List<Seat> findByEventAndStatus(Event event, SeatStatus status);
    Optional<Seat> findByEventAndSeatNumber(Event event, String seatNumber);
    List<Seat> findByEventAndSeatNumberIn(Event event, List<String> seatNumbers);
    long countByEventAndStatus(Event event, SeatStatus status);
    long countByEventAndTypeAndStatus(Event event, SeatType type, SeatStatus status);

    @Query("SELECT s FROM Seat s WHERE s.event = :event AND s.status = 'AVAILABLE' AND s.type = :type")
    List<Seat> findAvailableByEventAndType(@Param("event") Event event, @Param("type") SeatType type);

    boolean existsByEvent(Event event);

    // Find all seats that have been RESERVED longer than the given time (expired)
    @Query("SELECT s FROM Seat s WHERE s.status = 'RESERVED' AND s.reservedAt < :expiry")
    List<Seat> findExpiredReservations(@Param("expiry") LocalDateTime expiry);
}
