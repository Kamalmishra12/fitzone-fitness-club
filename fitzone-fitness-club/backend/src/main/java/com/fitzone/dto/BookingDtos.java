package com.fitzone.dto;

import com.fitzone.entity.Enums.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public class BookingDtos {

    public record CreateBookingRequest(
        @NotNull(message = "Membership plan is required.")
        Long planId,

        @NotNull(message = "Duration is required.")
        DurationType durationType,

        Long trainerId,

        LocalDate preferredStartDate,

        @Size(max = 500)
        String notes
    ) {}

    public record PaymentDto(
        Long id,
        PaymentProvider provider,
        String providerOrderId,
        String providerPaymentId,
        BigDecimal amount,
        String currency,
        PaymentStatus status,
        Instant paidAt,
        String failureReason,
        Instant createdAt
    ) {}

    public record BookingDto(
        Long id,
        String bookingCode,
        Long userId,
        String userName,
        String userEmail,
        Long planId,
        String planName,
        String tierCode,
        Long trainerId,
        String trainerName,
        DurationType durationType,
        BigDecimal amount,
        String currency,
        BookingStatus status,
        LocalDate preferredStartDate,
        String notes,
        PaymentDto payment,
        Instant createdAt
    ) {}

    public record MembershipDto(
        Long id,
        Long userId,
        String userName,
        String userEmail,
        Long planId,
        String planName,
        String tierCode,
        Long trainerId,
        String trainerName,
        DurationType durationType,
        LocalDate startDate,
        LocalDate endDate,
        MembershipStatus status,
        String workoutPlanDetails,
        String dietPlanDetails,
        Instant createdAt
    ) {}

    public record RazorpayCreateOrderRequest(
        @NotNull(message = "Booking ID is required.")
        Long bookingId
    ) {}

    public record RazorpayCreateOrderResponse(
        boolean gatewayConfigured,
        Long bookingId,
        String bookingCode,
        String provider,
        String providerOrderId,
        String keyId,
        long amountPaise,
        BigDecimal amount,
        String currency,
        PaymentStatus paymentStatus,
        String message
    ) {}

    public record RazorpayVerifyRequest(
        @NotNull(message = "Booking ID is required.")
        Long bookingId,

        @NotBlank(message = "Razorpay order ID is required.")
        String razorpayOrderId,

        @NotBlank(message = "Razorpay payment ID is required.")
        String razorpayPaymentId,

        @NotBlank(message = "Razorpay signature is required.")
        String razorpaySignature
    ) {}
}
