package com.fitzone.controller;

import com.fitzone.dto.AdminDtos.*;
import com.fitzone.dto.AuthDtos.UserDto;
import com.fitzone.dto.BookingDtos.BookingDto;
import com.fitzone.dto.BookingDtos.MembershipDto;
import com.fitzone.dto.CatalogDtos.*;
import com.fitzone.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<AdminDashboardDto> getDashboard() {
        return ResponseEntity.ok(adminService.getDashboard());
    }

    // Users
    @GetMapping("/users")
    public ResponseEntity<List<UserDto>> listUsers() {
        return ResponseEntity.ok(adminService.listUsers());
    }

    @PatchMapping("/users/{id}/status")
    public ResponseEntity<UserDto> updateUserStatus(
        @PathVariable Long id,
        @Valid @RequestBody UpdateUserStatusRequest request,
        Authentication auth
    ) {
        return ResponseEntity.ok(adminService.updateUserStatus(id, request.enabled(), auth.getName()));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Map<String, String>> deleteUser(@PathVariable Long id, Authentication auth) {
        adminService.deleteUser(id, auth.getName());
        return ResponseEntity.ok(Map.of("message", "User deleted."));
    }

    // Trainers
    @GetMapping("/trainers")
    public ResponseEntity<List<TrainerDto>> listTrainers() {
        return ResponseEntity.ok(adminService.listTrainers());
    }

    @PostMapping("/trainers")
    public ResponseEntity<TrainerDto> createTrainer(@Valid @RequestBody TrainerRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createTrainer(request));
    }

    @PutMapping("/trainers/{id}")
    public ResponseEntity<TrainerDto> updateTrainer(@PathVariable Long id, @Valid @RequestBody TrainerRequest request) {
        return ResponseEntity.ok(adminService.updateTrainer(id, request));
    }

    @DeleteMapping("/trainers/{id}")
    public ResponseEntity<Map<String, String>> deleteTrainer(@PathVariable Long id) {
        adminService.deleteTrainer(id);
        return ResponseEntity.ok(Map.of("message", "Trainer removed."));
    }

    // Programs
    @GetMapping("/programs")
    public ResponseEntity<List<WorkoutProgramDto>> listPrograms() {
        return ResponseEntity.ok(adminService.listPrograms());
    }

    @PostMapping("/programs")
    public ResponseEntity<WorkoutProgramDto> createProgram(@Valid @RequestBody WorkoutProgramRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createProgram(request));
    }

    @PutMapping("/programs/{id}")
    public ResponseEntity<WorkoutProgramDto> updateProgram(@PathVariable Long id, @Valid @RequestBody WorkoutProgramRequest request) {
        return ResponseEntity.ok(adminService.updateProgram(id, request));
    }

    @DeleteMapping("/programs/{id}")
    public ResponseEntity<Map<String, String>> deleteProgram(@PathVariable Long id) {
        adminService.deleteProgram(id);
        return ResponseEntity.ok(Map.of("message", "Workout program deleted."));
    }

    // Membership Plans
    @GetMapping("/plans")
    public ResponseEntity<List<MembershipPlanDto>> listPlans() {
        return ResponseEntity.ok(adminService.listPlans());
    }

    @PostMapping("/plans")
    public ResponseEntity<MembershipPlanDto> createPlan(@Valid @RequestBody MembershipPlanRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createPlan(request));
    }

    @PutMapping("/plans/{id}")
    public ResponseEntity<MembershipPlanDto> updatePlan(@PathVariable Long id, @Valid @RequestBody MembershipPlanRequest request) {
        return ResponseEntity.ok(adminService.updatePlan(id, request));
    }

    @DeleteMapping("/plans/{id}")
    public ResponseEntity<Map<String, String>> deletePlan(@PathVariable Long id) {
        adminService.deletePlan(id);
        return ResponseEntity.ok(Map.of("message", "Membership plan deleted."));
    }

    // Bookings & Memberships
    @GetMapping("/bookings")
    public ResponseEntity<List<BookingDto>> listBookings() {
        return ResponseEntity.ok(adminService.listBookings());
    }

    @PatchMapping("/bookings/{id}/status")
    public ResponseEntity<BookingDto> updateBookingStatus(
        @PathVariable Long id,
        @RequestBody AdminBookingStatusRequest request
    ) {
        return ResponseEntity.ok(adminService.updateBookingStatus(id, request));
    }

    @GetMapping("/memberships")
    public ResponseEntity<List<MembershipDto>> listMemberships() {
        return ResponseEntity.ok(adminService.listMemberships());
    }

    @PutMapping("/memberships/{id}")
    public ResponseEntity<MembershipDto> updateMembership(
        @PathVariable Long id,
        @RequestBody AdminMembershipUpdateRequest request
    ) {
        return ResponseEntity.ok(adminService.updateMembership(id, request));
    }

    // Enquiries
    @GetMapping("/enquiries")
    public ResponseEntity<List<ContactEnquiryDto>> listEnquiries() {
        return ResponseEntity.ok(adminService.listEnquiries());
    }

    @PatchMapping("/enquiries/{id}")
    public ResponseEntity<ContactEnquiryDto> updateEnquiry(
        @PathVariable Long id,
        @Valid @RequestBody AdminEnquiryUpdateRequest request
    ) {
        return ResponseEntity.ok(adminService.updateEnquiry(id, request));
    }
}
