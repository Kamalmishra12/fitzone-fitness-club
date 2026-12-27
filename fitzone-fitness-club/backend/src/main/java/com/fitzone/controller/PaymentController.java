package com.fitzone.controller;

import com.fitzone.dto.BookingDtos.*;
import com.fitzone.service.BookingPaymentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payments/razorpay")
public class PaymentController {

    private final BookingPaymentService bookingPaymentService;

    public PaymentController(BookingPaymentService bookingPaymentService) {
        this.bookingPaymentService = bookingPaymentService;
    }

    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> gatewayStatus() {
        boolean configured = bookingPaymentService.isRazorpayConfigured();
        return ResponseEntity.ok(Map.of(
            "provider", "RAZORPAY",
            "configured", configured,
            "message", configured
                ? "Razorpay payment gateway is configured and ready."
                : "Razorpay credentials are not configured yet. Payments remain AWAITING_PROVIDER_CONFIRMATION until verified."
        ));
    }

    @PostMapping("/create-order")
    public ResponseEntity<RazorpayCreateOrderResponse> createOrder(
        Authentication auth,
        @Valid @RequestBody RazorpayCreateOrderRequest request
    ) {
        return ResponseEntity.ok(bookingPaymentService.createRazorpayOrder(auth.getName(), request));
    }

    @PostMapping("/verify")
    public ResponseEntity<BookingDto> verifyPayment(
        Authentication auth,
        @Valid @RequestBody RazorpayVerifyRequest request
    ) {
        return ResponseEntity.ok(bookingPaymentService.verifyRazorpayPayment(auth.getName(), request));
    }

    @PostMapping("/webhook")
    public ResponseEntity<Map<String, String>> webhook(
        @RequestBody String rawBody,
        @RequestHeader(value = "X-Razorpay-Signature", required = false) String signature
    ) {
        bookingPaymentService.handleRazorpayWebhook(rawBody, signature);
        return ResponseEntity.ok(Map.of("status", "processed"));
    }
}
