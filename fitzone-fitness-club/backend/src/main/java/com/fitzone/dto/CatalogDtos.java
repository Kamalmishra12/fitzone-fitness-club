package com.fitzone.dto;

import com.fitzone.entity.Enums.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public class CatalogDtos {

    public record TrainerDto(
        Long id,
        String name,
        String specialization,
        Integer experienceYears,
        String certifications,
        String bio,
        String email,
        String phone,
        String imageUrl,
        boolean available,
        boolean featured
    ) {}

    public record TrainerRequest(
        @NotBlank(message = "Trainer name is required.")
        @Size(max = 120)
        String name,

        @NotBlank(message = "Specialization is required.")
        @Size(max = 150)
        String specialization,

        @NotNull(message = "Experience years is required.")
        @Min(0) @Max(60)
        Integer experienceYears,

        @NotBlank(message = "Certifications are required.")
        @Size(max = 255)
        String certifications,

        @NotBlank(message = "Biography is required.")
        String bio,

        @Email
        @Size(max = 160)
        String email,

        @Size(max = 25)
        String phone,

        @Size(max = 255)
        String imageUrl,

        Boolean available,
        Boolean featured
    ) {}

    public record WorkoutProgramDto(
        Long id,
        String title,
        String slug,
        String category,
        String description,
        String duration,
        DifficultyLevel difficultyLevel,
        String scheduleSummary,
        String caloriesBurn,
        String imageUrl,
        boolean featured,
        boolean active
    ) {}

    public record WorkoutProgramRequest(
        @NotBlank(message = "Program title is required.")
        @Size(max = 120)
        String title,

        @Size(max = 120)
        String slug,

        @NotBlank(message = "Category is required.")
        @Size(max = 80)
        String category,

        @NotBlank(message = "Description is required.")
        String description,

        @NotBlank(message = "Duration is required.")
        @Size(max = 80)
        String duration,

        @NotNull(message = "Difficulty level is required.")
        DifficultyLevel difficultyLevel,

        @Size(max = 160)
        String scheduleSummary,

        @Size(max = 80)
        String caloriesBurn,

        @Size(max = 255)
        String imageUrl,

        Boolean featured,
        Boolean active
    ) {}

    public record MembershipPlanDto(
        Long id,
        String name,
        String tierCode,
        String tagline,
        BigDecimal monthlyPrice,
        BigDecimal quarterlyPrice,
        BigDecimal yearlyPrice,
        List<String> features,
        boolean highlighted,
        boolean active,
        Integer displayOrder
    ) {}

    public record MembershipPlanRequest(
        @NotBlank(message = "Plan name is required.")
        @Size(max = 80)
        String name,

        @NotBlank(message = "Tier code is required.")
        @Size(max = 40)
        String tierCode,

        @Size(max = 200)
        String tagline,

        @NotNull(message = "Monthly price is required.")
        @DecimalMin(value = "0.01", message = "Monthly price must be positive.")
        BigDecimal monthlyPrice,

        @NotNull(message = "Quarterly price is required.")
        @DecimalMin(value = "0.01", message = "Quarterly price must be positive.")
        BigDecimal quarterlyPrice,

        @NotNull(message = "Yearly price is required.")
        @DecimalMin(value = "0.01", message = "Yearly price must be positive.")
        BigDecimal yearlyPrice,

        @NotEmpty(message = "At least one feature is required.")
        List<String> features,

        Boolean highlighted,
        Boolean active,
        Integer displayOrder
    ) {}

    public record BmiRequest(
        @NotNull(message = "Height is required.")
        @DecimalMin(value = "80.0", message = "Height must be at least 80 cm.")
        @DecimalMax(value = "260.0", message = "Height must be at most 260 cm.")
        Double heightCm,

        @NotNull(message = "Weight is required.")
        @DecimalMin(value = "20.0", message = "Weight must be at least 20 kg.")
        @DecimalMax(value = "350.0", message = "Weight must be at most 350 kg.")
        Double weightKg
    ) {}

    public record BmiResponse(
        double bmi,
        String category,
        String statusCode,
        String recommendation,
        String suggestedProgram
    ) {}

    public record ContactEnquiryRequest(
        @NotBlank(message = "Name is required.")
        @Size(max = 120)
        String name,

        @NotBlank(message = "Email is required.")
        @Email(message = "Please enter a valid email.")
        @Size(max = 160)
        String email,

        @NotBlank(message = "Phone number is required.")
        @Pattern(regexp = "^[0-9+\\-()\\s]{7,20}$", message = "Please enter a valid phone number.")
        String phone,

        @Size(max = 160)
        String subject,

        @NotBlank(message = "Message is required.")
        @Size(max = 2000)
        String message,

        EnquiryType enquiryType,
        Long trainerId
    ) {}

    public record ContactEnquiryDto(
        Long id,
        String name,
        String email,
        String phone,
        String subject,
        String message,
        EnquiryType enquiryType,
        Long trainerId,
        String trainerName,
        EnquiryStatus status,
        String adminNotes,
        Instant createdAt
    ) {}

    public record StatsDto(
        String happyMembers,
        String expertTrainers,
        String fitnessPrograms,
        String yearsExperience,
        long registeredUsersCount,
        long liveTrainersCount,
        long liveProgramsCount
    ) {}

    public record HomeResponse(
        StatsDto stats,
        List<WorkoutProgramDto> featuredPrograms,
        List<TrainerDto> featuredTrainers,
        List<MembershipPlanDto> plans
    ) {}
}
