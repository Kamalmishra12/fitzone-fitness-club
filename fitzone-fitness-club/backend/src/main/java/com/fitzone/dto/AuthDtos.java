package com.fitzone.dto;

import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.List;

public class AuthDtos {

    public record RegisterRequest(
        @NotBlank(message = "Full name is required.")
        @Size(min = 2, max = 120, message = "Full name must be between 2 and 120 characters.")
        String fullName,

        @NotBlank(message = "Email is required.")
        @Email(message = "Please provide a valid email address.")
        @Size(max = 160)
        String email,

        @Pattern(regexp = "^$|^[0-9+\\-()\\s]{7,20}$", message = "Please provide a valid phone number.")
        String phone,

        @NotBlank(message = "Password is required.")
        @Size(min = 8, max = 100, message = "Password must be at least 8 characters long.")
        String password
    ) {}

    public record LoginRequest(
        @NotBlank(message = "Email is required.")
        @Email(message = "Please provide a valid email address.")
        String email,

        @NotBlank(message = "Password is required.")
        String password
    ) {}

    public record ForgotPasswordRequest(
        @NotBlank(message = "Email is required.")
        @Email(message = "Please provide a valid email address.")
        String email
    ) {}

    public record ForgotPasswordResponse(
        String message,
        String devResetToken
    ) {}

    public record ResetPasswordRequest(
        @NotBlank(message = "Reset token is required.")
        String token,

        @NotBlank(message = "New password is required.")
        @Size(min = 8, max = 100, message = "Password must be at least 8 characters long.")
        String newPassword
    ) {}

    public record UpdateProfileRequest(
        @NotBlank(message = "Full name is required.")
        @Size(min = 2, max = 120)
        String fullName,

        @Pattern(regexp = "^$|^[0-9+\\-()\\s]{7,20}$", message = "Please provide a valid phone number.")
        String phone,

        @Size(max = 20)
        String gender,

        @Min(value = 12, message = "Age must be at least 12.")
        @Max(value = 100, message = "Age must be 100 or less.")
        Integer age,

        @DecimalMin(value = "80.0", message = "Height must be at least 80 cm.")
        @DecimalMax(value = "260.0", message = "Height must be at most 260 cm.")
        Double heightCm,

        @DecimalMin(value = "25.0", message = "Weight must be at least 25 kg.")
        @DecimalMax(value = "350.0", message = "Weight must be at most 350 kg.")
        Double weightKg,

        @Size(max = 200)
        String fitnessGoal
    ) {}

    public record UserDto(
        Long id,
        String fullName,
        String email,
        String phone,
        String gender,
        Integer age,
        Double heightCm,
        Double weightKg,
        String fitnessGoal,
        boolean enabled,
        List<String> roles,
        Instant createdAt
    ) {}

    public record AuthResponse(
        String token,
        String tokenType,
        long expiresInMs,
        UserDto user
    ) {}
}
