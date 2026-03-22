package com.eventmate.dto;

import com.eventmate.entity.User;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class UserDTO {
    private Long id;
    private String name;
    private String email;
    private String role;
    private String phone;
    private boolean enabled;
    private LocalDateTime createdAt;

    public static UserDTO from(User u) {
        UserDTO dto = new UserDTO();
        dto.id        = u.getId();
        dto.name      = u.getName();
        dto.email     = u.getEmail();
        dto.role      = u.getRole() != null ? u.getRole().name() : null;
        dto.phone     = u.getPhone();
        dto.enabled   = u.isEnabled();
        dto.createdAt = u.getCreatedAt();
        return dto;
    }
}
