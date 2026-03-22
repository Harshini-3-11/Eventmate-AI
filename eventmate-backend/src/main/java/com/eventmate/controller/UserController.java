package com.eventmate.controller;

import com.eventmate.dto.*;
import com.eventmate.entity.User;
import com.eventmate.repository.*;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {
    private final UserRepository    userRepository;
    private final BookingRepository bookingRepository;
    private final PasswordEncoder   passwordEncoder;

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<User>> getProfile(Authentication auth) {
        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setPassword(null);
        return ResponseEntity.ok(ApiResponse.success("Profile fetched", user));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<User>> updateProfile(
            @RequestBody UpdateProfileRequest req, Authentication auth) {
        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        if (req.getName()  != null && !req.getName().trim().isEmpty())  user.setName(req.getName().trim());
        if (req.getPhone() != null) user.setPhone(req.getPhone());
        if (req.getPassword() != null && req.getPassword().length() >= 6)
            user.setPassword(passwordEncoder.encode(req.getPassword()));
        userRepository.save(user);
        user.setPassword(null);
        return ResponseEntity.ok(ApiResponse.success("Profile updated", user));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<DashboardStats>> getDashboard(Authentication auth) {
        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        DashboardStats stats = DashboardStats.builder()
                .myBookings(bookingRepository.findByUser(user).size())
                .build();
        return ResponseEntity.ok(ApiResponse.success("Dashboard", stats));
    }

    @Data
    public static class UpdateProfileRequest {
        private String name;
        private String phone;
        private String password;
    }
}
