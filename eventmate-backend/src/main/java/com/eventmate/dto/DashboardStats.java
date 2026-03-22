package com.eventmate.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class DashboardStats {
    private long totalUsers;
    private long totalEvents;
    private long totalBookings;
    private long totalRevenue;
    private long approvedEvents;
    private long pendingEvents;
    private long cancelledEvents;
    private long upcomingEvents;
    private long myBookings;
    private long myEvents;
}
