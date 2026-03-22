package com.eventmate.service;

import com.eventmate.dto.ReviewRequest;
import com.eventmate.dto.ReviewResponse;
import com.eventmate.entity.*;
import com.eventmate.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReviewService {
    private final ReviewRepository reviewRepository;
    private final UserRepository   userRepository;
    private final EventRepository  eventRepository;
    private final BookingRepository bookingRepository;

    public ReviewResponse createReview(ReviewRequest request, String userEmail) {
        User  user  = userRepository.findByEmail(userEmail).orElseThrow(() -> new RuntimeException("User not found"));
        Event event = eventRepository.findById(request.getEventId()).orElseThrow(() -> new RuntimeException("Event not found"));
        if (reviewRepository.existsByUserAndEvent(user, event)) throw new RuntimeException("Already reviewed this event");
        if (!bookingRepository.existsByUserAndEvent(user, event)) throw new RuntimeException("You must book this event before reviewing");

        Review review = Review.builder()
                .user(user).event(event)
                .rating(request.getRating()).comment(request.getComment())
                .status(Review.Status.APPROVED)   // auto-approve
                .build();
        return mapToResponse(reviewRepository.save(review));
    }

    // Returns ALL approved reviews (no admin filter needed — all are auto-approved)
    public List<ReviewResponse> getAllApprovedReviews() {
        return reviewRepository.findAll().stream()
                .filter(r -> r.getStatus() == Review.Status.APPROVED)
                .map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<ReviewResponse> getEventReviews(Long eventId) {
        Event event = eventRepository.findById(eventId).orElseThrow(() -> new RuntimeException("Event not found"));
        return reviewRepository.findByEvent(event).stream()
                .map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<ReviewResponse> getPendingReviews() {
        return reviewRepository.findByStatus(Review.Status.PENDING).stream()
                .map(this::mapToResponse).collect(Collectors.toList());
    }

    public ReviewResponse moderateReview(Long id, String action) {
        Review r = reviewRepository.findById(id).orElseThrow(() -> new RuntimeException("Review not found"));
        r.setStatus(action.equals("approve") ? Review.Status.APPROVED : Review.Status.REJECTED);
        return mapToResponse(reviewRepository.save(r));
    }

    public void deleteReview(Long id) { reviewRepository.deleteById(id); }

    public List<ReviewResponse> getUserReviews(String email) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
        return reviewRepository.findByUser(user).stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    private ReviewResponse mapToResponse(Review r) {
        return ReviewResponse.builder()
                .id(r.getId())
                .eventId(r.getEvent().getId()).eventTitle(r.getEvent().getTitle())
                .userId(r.getUser().getId()).userName(r.getUser().getName())
                .rating(r.getRating()).comment(r.getComment())
                .status(r.getStatus()).createdAt(r.getCreatedAt())
                .build();
    }
}
