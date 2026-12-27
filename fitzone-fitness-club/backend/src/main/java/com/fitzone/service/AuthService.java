package com.fitzone.service;

import com.fitzone.dto.AuthDtos.*;
import com.fitzone.entity.Enums.RoleName;
import com.fitzone.entity.Role;
import com.fitzone.entity.User;
import com.fitzone.exception.BadRequestException;
import com.fitzone.exception.ResourceNotFoundException;
import com.fitzone.repository.RoleRepository;
import com.fitzone.repository.UserRepository;
import com.fitzone.security.CustomUserDetailsService;
import com.fitzone.security.JwtService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final CustomUserDetailsService userDetailsService;
    private final JwtService jwtService;
    private final String appEnv;

    public AuthService(
        UserRepository userRepository,
        RoleRepository roleRepository,
        PasswordEncoder passwordEncoder,
        AuthenticationManager authenticationManager,
        CustomUserDetailsService userDetailsService,
        JwtService jwtService,
        @Value("${app.env:dev}") String appEnv
    ) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.userDetailsService = userDetailsService;
        this.jwtService = jwtService;
        this.appEnv = appEnv;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String normalizedEmail = req.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new BadRequestException("An account with this email already exists.");
        }

        Role userRole = roleRepository.findByName(RoleName.ROLE_USER)
            .orElseGet(() -> roleRepository.save(new Role(RoleName.ROLE_USER)));

        User user = new User();
        user.setFullName(req.fullName().trim());
        user.setEmail(normalizedEmail);
        user.setPhone(req.phone() != null ? req.phone().trim() : null);
        user.setPassword(passwordEncoder.encode(req.password()));
        user.setEnabled(true);
        user.getRoles().add(userRole);

        user = userRepository.save(user);
        UserDetails details = userDetailsService.loadUserByUsername(user.getEmail());
        String token = jwtService.generateToken(details);
        return new AuthResponse(token, "Bearer", jwtService.getExpirationMs(), DtoMapper.toUserDto(user));
    }

    public AuthResponse login(LoginRequest req) {
        String normalizedEmail = req.email().trim().toLowerCase();
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(normalizedEmail, req.password())
        );

        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
            .orElseThrow(() -> new ResourceNotFoundException("Account not found."));
        UserDetails details = userDetailsService.loadUserByUsername(user.getEmail());
        String token = jwtService.generateToken(details);
        return new AuthResponse(token, "Bearer", jwtService.getExpirationMs(), DtoMapper.toUserDto(user));
    }

    @Transactional
    public ForgotPasswordResponse forgotPassword(ForgotPasswordRequest req) {
        String normalizedEmail = req.email().trim().toLowerCase();
        var userOpt = userRepository.findByEmailIgnoreCase(normalizedEmail);
        String devToken = null;

        if (userOpt.isPresent()) {
            User user = userOpt.get();
            String token = UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();
            user.setPasswordResetToken(token);
            user.setPasswordResetExpiry(Instant.now().plus(30, ChronoUnit.MINUTES));
            userRepository.save(user);
            if ("dev".equalsIgnoreCase(appEnv)) {
                devToken = token;
            }
        }

        return new ForgotPasswordResponse(
            "If an account matches that email, a password reset code has been issued (valid for 30 minutes).",
            devToken
        );
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest req) {
        User user = userRepository.findByPasswordResetToken(req.token().trim().toUpperCase())
            .orElseThrow(() -> new BadRequestException("Invalid or expired password reset code."));

        if (user.getPasswordResetExpiry() == null || user.getPasswordResetExpiry().isBefore(Instant.now())) {
            throw new BadRequestException("This password reset code has expired. Please request a new one.");
        }

        user.setPassword(passwordEncoder.encode(req.newPassword()));
        user.setPasswordResetToken(null);
        user.setPasswordResetExpiry(null);
        userRepository.save(user);
    }

    public User getCurrentUserEntity(String email) {
        return userRepository.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new ResourceNotFoundException("User account not found."));
    }

    @Transactional
    public UserDto updateProfile(String email, UpdateProfileRequest req) {
        User user = getCurrentUserEntity(email);
        user.setFullName(req.fullName().trim());
        user.setPhone(req.phone() != null ? req.phone().trim() : null);
        user.setGender(req.gender() != null ? req.gender().trim() : null);
        user.setAge(req.age());
        user.setHeightCm(req.heightCm());
        user.setWeightKg(req.weightKg());
        user.setFitnessGoal(req.fitnessGoal() != null ? req.fitnessGoal().trim() : null);
        return DtoMapper.toUserDto(userRepository.save(user));
    }
}
