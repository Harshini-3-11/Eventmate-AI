package com.eventmate.service;

import com.eventmate.dto.EventRequest;
import com.eventmate.dto.EventResponse;
import com.eventmate.entity.Event;
import com.eventmate.entity.Seat;
import com.eventmate.entity.Seat.SeatStatus;
import com.eventmate.entity.Seat.SeatType;
import com.eventmate.entity.User;
import com.eventmate.repository.EventRepository;
import com.eventmate.repository.ReviewRepository;
import com.eventmate.repository.SeatRepository;
import com.eventmate.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EventService {

    private final EventRepository  eventRepository;
    private final UserRepository   userRepository;
    private final ReviewRepository reviewRepository;
    private final SeatRepository   seatRepository;

    @Transactional
    public EventResponse createEvent(EventRequest req, String organizerEmail) {
        User organizer = userRepository.findByEmail(organizerEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        int vipCap    = req.getVipCapacity()    != null ? req.getVipCapacity()    : 0;
        int normalCap = req.getNormalCapacity() != null ? req.getNormalCapacity() : req.getTotalCapacity() - vipCap;
        int total     = vipCap + normalCap;

        BigDecimal vipPrice    = req.getVipPrice()    != null ? req.getVipPrice()    : BigDecimal.ZERO;
        BigDecimal normalPrice = req.getNormalPrice() != null ? req.getNormalPrice() : BigDecimal.ZERO;

        // Organizer events need approval; admin events are approved immediately
        Event.Status initialStatus = organizer.getRole() == User.Role.ADMIN
                ? Event.Status.APPROVED
                : Event.Status.PENDING_APPROVAL;

        Event event = Event.builder()
                .title(req.getTitle()).description(req.getDescription())
                .eventDate(req.getEventDate()).venue(req.getVenue()).address(req.getAddress())
                .category(req.getCategory())
                .totalCapacity(total).availableSeats(total)
                .vipCapacity(vipCap).vipPrice(vipPrice).vipAvailable(vipCap)
                .normalCapacity(normalCap).normalPrice(normalPrice).normalAvailable(normalCap)
                .price(normalPrice)
                .status(initialStatus)
                .organizer(organizer)
                .build();

        event = eventRepository.save(event);
        generateSeats(event, vipCap, vipPrice, normalCap, normalPrice);
        return mapToResponse(event);
    }

    private void generateSeats(Event event, int vipCap, BigDecimal vipPrice, int normalCap, BigDecimal normalPrice) {
        List<Seat> seats = new ArrayList<>();
        int seatsPerRow = 8;
        char rowChar = 'A';
        int remaining = vipCap;
        while (remaining > 0) {
            int count = Math.min(remaining, seatsPerRow);
            for (int i = 1; i <= count; i++) {
                seats.add(Seat.builder()
                        .event(event).rowLabel(String.valueOf(rowChar)).seatIndex(i)
                        .seatNumber(rowChar + "" + i).type(SeatType.VIP)
                        .status(SeatStatus.AVAILABLE).price(vipPrice).build());
            }
            remaining -= count; rowChar++;
        }
        remaining = normalCap;
        while (remaining > 0) {
            int count = Math.min(remaining, seatsPerRow);
            for (int i = 1; i <= count; i++) {
                seats.add(Seat.builder()
                        .event(event).rowLabel(String.valueOf(rowChar)).seatIndex(i)
                        .seatNumber(rowChar + "" + i).type(SeatType.NORMAL)
                        .status(SeatStatus.AVAILABLE).price(normalPrice).build());
            }
            remaining -= count; rowChar++;
        }
        seatRepository.saveAll(seats);
    }

    @Transactional
    public EventResponse updateEvent(Long id, EventRequest req) {
        Event event = eventRepository.findById(id).orElseThrow(() -> new RuntimeException("Event not found"));
        event.setTitle(req.getTitle()); event.setDescription(req.getDescription());
        event.setEventDate(req.getEventDate()); event.setVenue(req.getVenue()); event.setAddress(req.getAddress());
        event.setCategory(req.getCategory());
        if (req.getStatus() != null) event.setStatus(req.getStatus());
        return mapToResponse(eventRepository.save(event));
    }

    public EventResponse updateEventImage(Long id, String imageUrl) {
        Event event = eventRepository.findById(id).orElseThrow(() -> new RuntimeException("Event not found"));
        event.setImageUrl(imageUrl);
        return mapToResponse(eventRepository.save(event));
    }

    // Only APPROVED events shown to users
    public List<EventResponse> getAllEvents() {
        return eventRepository.findAll().stream()
                .filter(e -> e.getStatus() == Event.Status.APPROVED || e.getStatus() == Event.Status.UPCOMING || e.getStatus() == Event.Status.ONGOING)
                .map(this::mapToResponse).collect(Collectors.toList());
    }

    // Admin sees ALL events (all statuses)
    public List<EventResponse> getAllEventsAdmin() {
        return eventRepository.findAll().stream()
                .map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<EventResponse> getEventsByCategory(Event.Category category) {
        return eventRepository.findByCategory(category).stream()
                .filter(e -> e.getStatus() == Event.Status.APPROVED || e.getStatus() == Event.Status.UPCOMING)
                .map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<EventResponse> getEventsByOrganizer(String email) {
        User org = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
        return eventRepository.findByOrganizer(org).stream()
                .map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<EventResponse> searchEvents(String title) {
        return eventRepository.findByTitleContainingIgnoreCase(title).stream()
                .filter(e -> e.getStatus() == Event.Status.APPROVED || e.getStatus() == Event.Status.UPCOMING)
                .map(this::mapToResponse).collect(Collectors.toList());
    }

    public EventResponse getEventById(Long id) {
        return mapToResponse(eventRepository.findById(id).orElseThrow(() -> new RuntimeException("Event not found")));
    }

    public void deleteEvent(Long id) { eventRepository.deleteById(id); }

    // Approve or reject event (admin only)
    @Transactional
    public EventResponse approveEvent(Long id, String action) {
        Event event = eventRepository.findById(id).orElseThrow(() -> new RuntimeException("Event not found"));
        if ("approve".equals(action)) event.setStatus(Event.Status.APPROVED);
        else if ("reject".equals(action)) event.setStatus(Event.Status.CANCELLED);
        return mapToResponse(eventRepository.save(event));
    }

    public EventResponse mapToResponse(Event event) {
        Double avgRating = null;
        try {
            List<com.eventmate.entity.Review> reviews = reviewRepository.findByEvent(event);
            if (!reviews.isEmpty())
                avgRating = reviews.stream().mapToInt(r -> r.getRating()).average().orElse(0);
        } catch (Exception ignored) {}

        long vipAvail    = event.getVipCapacity()    != null ? seatRepository.countByEventAndTypeAndStatus(event, SeatType.VIP,    SeatStatus.AVAILABLE) : 0;
        long normalAvail = event.getNormalCapacity() != null ? seatRepository.countByEventAndTypeAndStatus(event, SeatType.NORMAL, SeatStatus.AVAILABLE) : 0;

        return EventResponse.builder()
                .id(event.getId()).title(event.getTitle()).description(event.getDescription())
                .eventDate(event.getEventDate()).venue(event.getVenue()).address(event.getAddress())
                .category(event.getCategory()).totalCapacity(event.getTotalCapacity())
                .availableSeats(event.getAvailableSeats())
                .vipCapacity(event.getVipCapacity()).vipPrice(event.getVipPrice()).vipAvailable((int)vipAvail)
                .normalCapacity(event.getNormalCapacity()).normalPrice(event.getNormalPrice()).normalAvailable((int)normalAvail)
                .price(event.getPrice()).imageUrl(event.getImageUrl()).status(event.getStatus())
                .organizerName(event.getOrganizer() != null ? event.getOrganizer().getName() : null)
                .averageRating(avgRating)
                .build();
    }
}
