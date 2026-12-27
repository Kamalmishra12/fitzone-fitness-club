package com.fitzone.dto;

import com.fitzone.entity.Enums.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.List;

public class AdminDtos {

    public record MonthlyRevenuePoint(
        String label,
        BigDecimal revenue,
        long paidCount
    ) {}

    public record AdminDashboardDto(
        long totalMembers,
        long activeMemberships,
        long expiredMemberships,
        long totalTrainers,
        long totalPrograms,
        long pendingBookings,
        long newEnquiries,
        BigDecimal confirmedRevenue,
        BigDecimal pendingPaymentVolume,
        boolean razorpayConfigured,
        List<MonthlyRevenuePoint> revenueOverview
    ) {}

    public record UpdateUserStatusRequest(
        @NotNull Boolean enabled
    ) {}

    public record AdminBookingStatusRequest(
        BookingStatus bookingStatus,
        PaymentStatus paymentStatus,
        PaymentProvider paymentProvider,
        String referenceNote,
        Long trainerId,
        String workoutPlanDetails,
        String dietPlanDetails
    ) {}

    public record AdminMembershipUpdateRequest(
        MembershipStatus status,
        Long trainerId,
        String workoutPlanDetails,
        String dietPlanDetails
    ) {}

    public record AdminEnquiryUpdateRequest(
        @NotNull EnquiryStatus status,
        @Size(max = 2000)
        String adminNotes
    ) {}
}
