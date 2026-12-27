package com.fitzone.service;

import com.fitzone.dto.AuthDtos.UserDto;
import com.fitzone.dto.BookingDtos.*;
import com.fitzone.dto.CatalogDtos.*;
import com.fitzone.entity.*;

import java.util.Arrays;
import java.util.List;

public final class DtoMapper {

    private DtoMapper() {}

    public static UserDto toUserDto(User user) {
        List<String> roles = user.getRoles().stream()
            .map(r -> r.getName().name())
            .sorted()
            .toList();
        return new UserDto(
            user.getId(),
            user.getFullName(),
            user.getEmail(),
            user.getPhone(),
            user.getGender(),
            user.getAge(),
            user.getHeightCm(),
            user.getWeightKg(),
            user.getFitnessGoal(),
            user.isEnabled(),
            roles,
            user.getCreatedAt()
        );
    }

    public static TrainerDto toTrainerDto(Trainer t) {
        return new TrainerDto(
            t.getId(),
            t.getName(),
            t.getSpecialization(),
            t.getExperienceYears(),
            t.getCertifications(),
            t.getBio(),
            t.getEmail(),
            t.getPhone(),
            t.getImageUrl(),
            t.isAvailable(),
            t.isFeatured()
        );
    }

    public static WorkoutProgramDto toProgramDto(WorkoutProgram p) {
        return new WorkoutProgramDto(
            p.getId(),
            p.getTitle(),
            p.getSlug(),
            p.getCategory(),
            p.getDescription(),
            p.getDuration(),
            p.getDifficultyLevel(),
            p.getScheduleSummary(),
            p.getCaloriesBurn(),
            p.getImageUrl(),
            p.isFeatured(),
            p.isActive()
        );
    }

    public static MembershipPlanDto toPlanDto(MembershipPlan p) {
        List<String> features = p.getFeaturesText() == null ? List.of() :
            Arrays.stream(p.getFeaturesText().split("\\r?\\n"))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
        return new MembershipPlanDto(
            p.getId(),
            p.getName(),
            p.getTierCode(),
            p.getTagline(),
            p.getMonthlyPrice(),
            p.getQuarterlyPrice(),
            p.getYearlyPrice(),
            features,
            p.isHighlighted(),
            p.isActive(),
            p.getDisplayOrder()
        );
    }

    public static PaymentDto toPaymentDto(Payment p) {
        if (p == null) return null;
        return new PaymentDto(
            p.getId(),
            p.getProvider(),
            p.getProviderOrderId(),
            p.getProviderPaymentId(),
            p.getAmount(),
            p.getCurrency(),
            p.getStatus(),
            p.getPaidAt(),
            p.getFailureReason(),
            p.getCreatedAt()
        );
    }

    public static BookingDto toBookingDto(Booking b) {
        return new BookingDto(
            b.getId(),
            b.getBookingCode(),
            b.getUser().getId(),
            b.getUser().getFullName(),
            b.getUser().getEmail(),
            b.getPlan().getId(),
            b.getPlan().getName(),
            b.getPlan().getTierCode(),
            b.getTrainer() != null ? b.getTrainer().getId() : null,
            b.getTrainer() != null ? b.getTrainer().getName() : null,
            b.getDurationType(),
            b.getAmount(),
            b.getCurrency(),
            b.getStatus(),
            b.getPreferredStartDate(),
            b.getNotes(),
            toPaymentDto(b.getPayment()),
            b.getCreatedAt()
        );
    }

    public static MembershipDto toMembershipDto(Membership m) {
        return new MembershipDto(
            m.getId(),
            m.getUser().getId(),
            m.getUser().getFullName(),
            m.getUser().getEmail(),
            m.getPlan().getId(),
            m.getPlan().getName(),
            m.getPlan().getTierCode(),
            m.getTrainer() != null ? m.getTrainer().getId() : null,
            m.getTrainer() != null ? m.getTrainer().getName() : null,
            m.getDurationType(),
            m.getStartDate(),
            m.getEndDate(),
            m.getStatus(),
            m.getWorkoutPlanDetails(),
            m.getDietPlanDetails(),
            m.getCreatedAt()
        );
    }

    public static ContactEnquiryDto toEnquiryDto(ContactEnquiry e) {
        return new ContactEnquiryDto(
            e.getId(),
            e.getName(),
            e.getEmail(),
            e.getPhone(),
            e.getSubject(),
            e.getMessage(),
            e.getEnquiryType(),
            e.getTrainer() != null ? e.getTrainer().getId() : null,
            e.getTrainer() != null ? e.getTrainer().getName() : null,
            e.getStatus(),
            e.getAdminNotes(),
            e.getCreatedAt()
        );
    }
}
