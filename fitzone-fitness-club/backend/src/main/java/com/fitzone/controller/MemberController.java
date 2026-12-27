package com.fitzone.controller;

import com.fitzone.dto.AuthDtos.UpdateProfileRequest;
import com.fitzone.dto.AuthDtos.UserDto;
import com.fitzone.dto.BookingDtos.BookingDto;
import com.fitzone.dto.BookingDtos.CreateBookingRequest;
import com.fitzone.dto.BookingDtos.MembershipDto;
import com.fitzone.dto.CatalogDtos.ContactEnquiryDto;
import com.fitzone.service.AuthService;
import com.fitzone.service.BookingPaymentService;
import com.fitzone.service.CatalogService;
import com.fitzone.service.DtoMapper;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/member")
public class MemberController {

    private final AuthService authService;
    private final BookingPaymentService bookingPaymentService;
    private final CatalogService catalogService;

    public MemberController(
        AuthService authService,
        BookingPaymentService bookingPaymentService,
        CatalogService catalogService
    ) {
        this.authService = authService;
        this.bookingPaymentService = bookingPaymentService;
        this.catalogService = catalogService;
    }

    @GetMapping("/profile")
    public ResponseEntity<UserDto> getProfile(Authentication auth) {
        return ResponseEntity.ok(DtoMapper.toUserDto(authService.getCurrentUserEntity(auth.getName())));
    }

    @PutMapping("/profile")
    public ResponseEntity<UserDto> updateProfile(
        Authentication auth,
        @Valid @RequestBody UpdateProfileRequest request
    ) {
        return ResponseEntity.ok(authService.updateProfile(auth.getName(), request));
    }

    @GetMapping("/memberships")
    public ResponseEntity<List<MembershipDto>> getMemberships(Authentication auth) {
        return ResponseEntity.ok(bookingPaymentService.getUserMemberships(auth.getName()));
    }

    @GetMapping("/bookings")
    public ResponseEntity<List<BookingDto>> getBookings(Authentication auth) {
        return ResponseEntity.ok(bookingPaymentService.getUserBookings(auth.getName()));
    }

    @PostMapping("/bookings")
    public ResponseEntity<BookingDto> createBooking(
        Authentication auth,
        @Valid @RequestBody CreateBookingRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(bookingPaymentService.createBooking(auth.getName(), request));
    }

    @PostMapping("/bookings/{id}/cancel")
    public ResponseEntity<BookingDto> cancelBooking(Authentication auth, @PathVariable Long id) {
        return ResponseEntity.ok(bookingPaymentService.cancelBooking(auth.getName(), id));
    }

    @GetMapping("/enquiries")
    public ResponseEntity<List<ContactEnquiryDto>> getMyEnquiries(Authentication auth) {
        return ResponseEntity.ok(catalogService.getEnquiriesByEmail(auth.getName()));
    }
}
