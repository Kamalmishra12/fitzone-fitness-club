package com.fitzone.entity;

public class Enums {

    public enum RoleName {
        ROLE_USER,
        ROLE_ADMIN
    }

    public enum DurationType {
        MONTHLY(1),
        QUARTERLY(3),
        YEARLY(12);

        private final int months;

        DurationType(int months) {
            this.months = months;
        }

        public int getMonths() {
            return months;
        }
    }

    public enum MembershipStatus {
        PENDING,
        ACTIVE,
        EXPIRED,
        CANCELLED
    }

    public enum BookingStatus {
        PENDING,
        CONFIRMED,
        CANCELLED,
        COMPLETED
    }

    public enum PaymentProvider {
        RAZORPAY,
        OFFLINE,
        MANUAL
    }

    public enum PaymentStatus {
        PENDING,
        AWAITING_PROVIDER_CONFIRMATION,
        PAID,
        FAILED,
        REFUNDED
    }

    public enum EnquiryType {
        GENERAL,
        TRAINER_BOOKING,
        CALLBACK
    }

    public enum EnquiryStatus {
        NEW,
        IN_PROGRESS,
        RESOLVED
    }

    public enum DifficultyLevel {
        BEGINNER,
        INTERMEDIATE,
        ADVANCED,
        ALL_LEVELS
    }
}
