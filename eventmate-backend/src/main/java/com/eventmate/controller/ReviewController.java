package com.eventmate.controller;

import com.eventmate.dto.*;
import com.eventmate.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {
    private final ReviewService reviewService;

    private boolean isAdmin(Authentication auth) {
        return auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ReviewResponse>> createReview(@Valid @RequestBody ReviewRequest request, Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success("Review submitted", reviewService.createReview(request, auth.getName())));
    }

    @GetMapping("/all")
    public ResponseEntity<ApiResponse<List<ReviewResponse>>> getAllApprovedReviews() {
        return ResponseEntity.ok(ApiResponse.success("Reviews fetched", reviewService.getAllApprovedReviews()));
    }

    @GetMapping("/event/{eventId}")
    public ResponseEntity<ApiResponse<List<ReviewResponse>>> getEventReviews(@PathVariable Long eventId) {
        return ResponseEntity.ok(ApiResponse.success("Reviews fetched", reviewService.getEventReviews(eventId)));
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<ReviewResponse>>> getMyReviews(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success("My reviews", reviewService.getUserReviews(auth.getName())));
    }

    @GetMapping("/admin/pending")
    public ResponseEntity<ApiResponse<List<ReviewResponse>>> getPendingReviews(Authentication auth) {
        if (!isAdmin(auth)) return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error("Access denied"));
        return ResponseEntity.ok(ApiResponse.success("Pending reviews", reviewService.getPendingReviews()));
    }

    @PutMapping("/admin/{id}/moderate")
    public ResponseEntity<ApiResponse<ReviewResponse>> moderateReview(@PathVariable Long id, @RequestParam String action, Authentication auth) {
        if (!isAdmin(auth)) return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error("Access denied"));
        return ResponseEntity.ok(ApiResponse.success("Review moderated", reviewService.moderateReview(id, action)));
    }

    @DeleteMapping("/admin/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteReview(@PathVariable Long id, Authentication auth) {
        if (!isAdmin(auth)) return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ApiResponse.error("Access denied"));
        reviewService.deleteReview(id);
        return ResponseEntity.ok(ApiResponse.success("Review deleted", null));
    }
}
