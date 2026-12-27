package com.fitzone.service;

import com.fitzone.dto.BookingDtos.*;
import com.fitzone.entity.*;
import com.fitzone.entity.Enums.*;
import com.fitzone.exception.BadRequestException;
import com.fitzone.exception.ResourceNotFoundException;
import com.fitzone.repository.*;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Base64;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class BookingPaymentService {

    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final MembershipRepository membershipRepository;
    private final MembershipPlanRepository planRepository;
    private final TrainerRepository trainerRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;

    private final String razorpayKeyId;
    private final String razorpayKeySecret;
    private final String razorpayWebhookSecret;
    private final String defaultCurrency;

    public BookingPaymentService(
        BookingRepository bookingRepository,
        PaymentRepository paymentRepository,
        MembershipRepository membershipRepository,
        MembershipPlanRepository planRepository,
        TrainerRepository trainerRepository,
        UserRepository userRepository,
        ObjectMapper objectMapper,
        @Value("${app.razorpay.key-id:}") String razorpayKeyId,
        @Value("${app.razorpay.key-secret:}") String razorpayKeySecret,
        @Value("${app.razorpay.webhook-secret:}") String razorpayWebhookSecret,
        @Value("${app.razorpay.currency:INR}") String defaultCurrency
    ) {
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
        this.membershipRepository = membershipRepository;
        this.planRepository = planRepository;
        this.trainerRepository = trainerRepository;
        this.userRepository = userRepository;
        this.objectMapper = objectMapper;
        this.razorpayKeyId = razorpayKeyId != null ? razorpayKeyId.trim() : "";
        this.razorpayKeySecret = razorpayKeySecret != null ? razorpayKeySecret.trim() : "";
        this.razorpayWebhookSecret = razorpayWebhookSecret != null ? razorpayWebhookSecret.trim() : "";
        this.defaultCurrency = defaultCurrency != null && !defaultCurrency.isBlank() ? defaultCurrency : "INR";
    }

    public boolean isRazorpayConfigured() {
        return !razorpayKeyId.isEmpty() && !razorpayKeySecret.isEmpty();
    }

    @Transactional
    public BookingDto createBooking(String userEmail, CreateBookingRequest req) {
        User user = userRepository.findByEmailIgnoreCase(userEmail)
            .orElseThrow(() -> new ResourceNotFoundException("User account not found."));
        MembershipPlan plan = planRepository.findById(req.planId())
            .filter(MembershipPlan::isActive)
            .orElseThrow(() -> new ResourceNotFoundException("Selected membership plan is unavailable."));

        Trainer trainer = null;
        if (req.trainerId() != null) {
            trainer = trainerRepository.findById(req.trainerId())
                .orElseThrow(() -> new ResourceNotFoundException("Selected trainer not found."));
        }

        BigDecimal amount = plan.getPriceForDuration(req.durationType());
        LocalDate startDate = req.preferredStartDate() != null ? req.preferredStartDate() : LocalDate.now();
        if (startDate.isBefore(LocalDate.now())) {
            throw new BadRequestException("Preferred start date cannot be in the past.");
        }

        String bookingCode = "FZ-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Booking booking = new Booking();
        booking.setBookingCode(bookingCode);
        booking.setUser(user);
        booking.setPlan(plan);
        booking.setTrainer(trainer);
        booking.setDurationType(req.durationType());
        booking.setAmount(amount);
        booking.setCurrency(defaultCurrency);
        booking.setStatus(BookingStatus.PENDING);
        booking.setPreferredStartDate(startDate);
        booking.setNotes(req.notes() != null ? req.notes().trim() : null);
        booking = bookingRepository.save(booking);

        // Payment MUST remain awaiting confirmation until confirmed by Razorpay or verified by admin offline.
        Payment payment = new Payment();
        payment.setBooking(booking);
        payment.setProvider(PaymentProvider.RAZORPAY);
        payment.setAmount(amount);
        payment.setCurrency(defaultCurrency);
        payment.setStatus(PaymentStatus.AWAITING_PROVIDER_CONFIRMATION);
        payment = paymentRepository.save(payment);
        booking.setPayment(payment);

        return DtoMapper.toBookingDto(booking);
    }

    public List<BookingDto> getUserBookings(String userEmail) {
        User user = userRepository.findByEmailIgnoreCase(userEmail)
            .orElseThrow(() -> new ResourceNotFoundException("User account not found."));
        return bookingRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
            .stream().map(DtoMapper::toBookingDto).toList();
    }

    public List<MembershipDto> getUserMemberships(String userEmail) {
        User user = userRepository.findByEmailIgnoreCase(userEmail)
            .orElseThrow(() -> new ResourceNotFoundException("User account not found."));
        return membershipRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
            .stream().map(DtoMapper::toMembershipDto).toList();
    }

    @Transactional
    public BookingDto cancelBooking(String userEmail, Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new ResourceNotFoundException("Booking not found."));
        if (!booking.getUser().getEmail().equalsIgnoreCase(userEmail)) {
            throw new BadRequestException("You can only cancel your own bookings.");
        }
        if (booking.getStatus() == BookingStatus.CONFIRMED || booking.getStatus() == BookingStatus.COMPLETED) {
            throw new BadRequestException("Confirmed bookings must be cancelled through FITZONE reception.");
        }
        booking.setStatus(BookingStatus.CANCELLED);
        if (booking.getPayment() != null && booking.getPayment().getStatus() != PaymentStatus.PAID) {
            booking.getPayment().setStatus(PaymentStatus.FAILED);
            booking.getPayment().setFailureReason("Cancelled by member before payment confirmation.");
            paymentRepository.save(booking.getPayment());
        }
        return DtoMapper.toBookingDto(bookingRepository.save(booking));
    }

    @Transactional
    public RazorpayCreateOrderResponse createRazorpayOrder(String userEmail, RazorpayCreateOrderRequest req) {
        Booking booking = bookingRepository.findById(req.bookingId())
            .orElseThrow(() -> new ResourceNotFoundException("Booking not found."));
        if (!booking.getUser().getEmail().equalsIgnoreCase(userEmail)) {
            throw new BadRequestException("You can only initiate payment for your own booking.");
        }
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new BadRequestException("Cannot pay for a cancelled booking.");
        }
        Payment payment = booking.getPayment();
        if (payment == null) {
            payment = new Payment();
            payment.setBooking(booking);
            payment.setProvider(PaymentProvider.RAZORPAY);
            payment.setAmount(booking.getAmount());
            payment.setCurrency(booking.getCurrency());
            payment.setStatus(PaymentStatus.AWAITING_PROVIDER_CONFIRMATION);
            payment = paymentRepository.save(payment);
            booking.setPayment(payment);
        }
        if (payment.getStatus() == PaymentStatus.PAID) {
            throw new BadRequestException("This booking has already been confirmed as paid.");
        }

        long amountPaise = booking.getAmount().multiply(BigDecimal.valueOf(100)).longValueExact();

        if (!isRazorpayConfigured()) {
            payment.setStatus(PaymentStatus.AWAITING_PROVIDER_CONFIRMATION);
            paymentRepository.save(payment);
            return new RazorpayCreateOrderResponse(
                false,
                booking.getId(),
                booking.getBookingCode(),
                "RAZORPAY",
                null,
                null,
                amountPaise,
                booking.getAmount(),
                booking.getCurrency(),
                payment.getStatus(),
                "Razorpay API keys are not configured on the server yet. Your application is saved with status AWAITING_PROVIDER_CONFIRMATION — no payment has been charged or marked successful."
            );
        }

        try {
            String auth = Base64.getEncoder().encodeToString(
                (razorpayKeyId + ":" + razorpayKeySecret).getBytes(StandardCharsets.UTF_8)
            );
            String payload = objectMapper.writeValueAsString(Map.of(
                "amount", amountPaise,
                "currency", booking.getCurrency(),
                "receipt", booking.getBookingCode(),
                "notes", Map.of("bookingId", String.valueOf(booking.getId()), "plan", booking.getPlan().getName())
            ));

            HttpRequest httpReq = HttpRequest.newBuilder()
                .uri(URI.create("https://api.razorpay.com/v1/orders"))
                .header("Authorization", "Basic " + auth)
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(payload))
                .build();

            HttpResponse<String> httpRes = HttpClient.newHttpClient()
                .send(httpReq, HttpResponse.BodyHandlers.ofString());

            if (httpRes.statusCode() < 200 || httpRes.statusCode() >= 300) {
                throw new IllegalStateException("Razorpay order creation failed (HTTP " + httpRes.statusCode() + "). Payment remains unconfirmed.");
            }

            JsonNode json = objectMapper.readTree(httpRes.body());
            String orderId = json.path("id").asText();
            payment.setProvider(PaymentProvider.RAZORPAY);
            payment.setProviderOrderId(orderId);
            payment.setStatus(PaymentStatus.AWAITING_PROVIDER_CONFIRMATION);
            paymentRepository.save(payment);

            return new RazorpayCreateOrderResponse(
                true,
                booking.getId(),
                booking.getBookingCode(),
                "RAZORPAY",
                orderId,
                razorpayKeyId,
                amountPaise,
                booking.getAmount(),
                booking.getCurrency(),
                payment.getStatus(),
                "Razorpay order created. Complete payment in Razorpay checkout to verify and activate your membership."
            );
        } catch (IllegalStateException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to reach Razorpay payment gateway right now. Payment remains unconfirmed.");
        }
    }

    @Transactional
    public BookingDto verifyRazorpayPayment(String userEmail, RazorpayVerifyRequest req) {
        if (!isRazorpayConfigured()) {
            throw new IllegalStateException("Razorpay credentials are not configured on the server; payment cannot be verified.");
        }

        Booking booking = bookingRepository.findById(req.bookingId())
            .orElseThrow(() -> new ResourceNotFoundException("Booking not found."));
        if (!booking.getUser().getEmail().equalsIgnoreCase(userEmail)) {
            throw new BadRequestException("Unauthorized booking reference.");
        }

        Payment payment = paymentRepository.findByBookingId(booking.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Payment record not found."));

        if (payment.getProviderOrderId() == null || !payment.getProviderOrderId().equals(req.razorpayOrderId())) {
            payment.setStatus(PaymentStatus.FAILED);
            payment.setFailureReason("Order ID mismatch during verification.");
            paymentRepository.save(payment);
            throw new BadRequestException("Order ID does not match this booking.");
        }

        String signedPayload = req.razorpayOrderId() + "|" + req.razorpayPaymentId();
        String expectedSignature = hmacSha256Hex(signedPayload, razorpayKeySecret);
        boolean valid = MessageDigest.isEqual(
            expectedSignature.getBytes(StandardCharsets.UTF_8),
            req.razorpaySignature().trim().getBytes(StandardCharsets.UTF_8)
        );

        if (!valid) {
            payment.setStatus(PaymentStatus.FAILED);
            payment.setFailureReason("Signature verification failed.");
            paymentRepository.save(payment);
            throw new BadRequestException("Payment signature verification failed. Payment was NOT confirmed.");
        }

        payment.setProviderPaymentId(req.razorpayPaymentId());
        payment.setProviderSignature(req.razorpaySignature().trim());
        payment.setStatus(PaymentStatus.PAID);
        payment.setPaidAt(Instant.now());
        payment.setFailureReason(null);
        paymentRepository.save(payment);

        booking.setStatus(BookingStatus.CONFIRMED);
        bookingRepository.save(booking);

        activateMembershipForBooking(booking, null, null);
        return DtoMapper.toBookingDto(booking);
    }

    @Transactional
    public void handleRazorpayWebhook(String rawBody, String signatureHeader) {
        if (razorpayWebhookSecret.isEmpty()) {
            throw new IllegalStateException("Razorpay webhook secret is not configured.");
        }
        if (signatureHeader == null || signatureHeader.isBlank()) {
            throw new BadRequestException("Missing X-Razorpay-Signature header.");
        }

        String expected = hmacSha256Hex(rawBody, razorpayWebhookSecret);
        boolean valid = MessageDigest.isEqual(
            expected.getBytes(StandardCharsets.UTF_8),
            signatureHeader.trim().getBytes(StandardCharsets.UTF_8)
        );
        if (!valid) {
            throw new BadRequestException("Invalid webhook signature.");
        }

        try {
            JsonNode root = objectMapper.readTree(rawBody);
            String event = root.path("event").asText();
            JsonNode paymentEntity = root.path("payload").path("payment").path("entity");
            String orderId = paymentEntity.path("order_id").asText(null);
            String paymentId = paymentEntity.path("id").asText(null);

            if (orderId == null || orderId.isBlank()) return;

            paymentRepository.findByProviderOrderId(orderId).ifPresent(payment -> {
                if ("payment.captured".equals(event)) {
                    payment.setProviderPaymentId(paymentId);
                    payment.setStatus(PaymentStatus.PAID);
                    payment.setPaidAt(Instant.now());
                    payment.setFailureReason(null);
                    paymentRepository.save(payment);

                    Booking booking = payment.getBooking();
                    booking.setStatus(BookingStatus.CONFIRMED);
                    bookingRepository.save(booking);
                    activateMembershipForBooking(booking, null, null);
                } else if ("payment.failed".equals(event) && payment.getStatus() != PaymentStatus.PAID) {
                    payment.setStatus(PaymentStatus.FAILED);
                    payment.setFailureReason(paymentEntity.path("error_description").asText("Payment failed at provider."));
                    paymentRepository.save(payment);
                }
            });
        } catch (Exception ex) {
            throw new BadRequestException("Malformed webhook payload.");
        }
    }

    public Membership activateMembershipForBooking(Booking booking, String customWorkout, String customDiet) {
        LocalDate start = booking.getPreferredStartDate() != null ? booking.getPreferredStartDate() : LocalDate.now();
        LocalDate end = start.plusMonths(booking.getDurationType().getMonths());

        Membership m = new Membership();
        m.setUser(booking.getUser());
        m.setPlan(booking.getPlan());
        m.setTrainer(booking.getTrainer());
        m.setDurationType(booking.getDurationType());
        m.setStartDate(start);
        m.setEndDate(end);
        m.setStatus(MembershipStatus.ACTIVE);
        m.setWorkoutPlanDetails(customWorkout != null && !customWorkout.isBlank()
            ? customWorkout.trim()
            : defaultWorkoutPlanForTier(booking.getPlan().getTierCode()));
        m.setDietPlanDetails(customDiet != null && !customDiet.isBlank()
            ? customDiet.trim()
            : defaultDietPlanForTier(booking.getPlan().getTierCode()));
        return membershipRepository.save(m);
    }

    private String defaultWorkoutPlanForTier(String tierCode) {
        return switch (tierCode == null ? "" : tierCode.toUpperCase()) {
            case "ELITE" -> "5-Day Personal Coaching Split: Upper Strength, Lower Power, Metabolic Conditioning, Hypertrophy Focus, Mobility & Core.";
            case "PREMIUM" -> "4-Day Push/Pull/Legs/Conditioning Split + 2 Guided Group Fitness Sessions per week.";
            default -> "3-Day Full-Body Foundation Program: Compound Lifts, Assisted Machines, and 20-min Cardio Finishers.";
        };
    }

    private String defaultDietPlanForTier(String tierCode) {
        return switch (tierCode == null ? "" : tierCode.toUpperCase()) {
            case "ELITE" -> "Customized macro-tracked Indian meal plan with weekly coach check-ins, pre/post workout fueling, and hydration protocol.";
            case "PREMIUM" -> "Balanced high-protein nutrition template tailored for lean gain or fat loss with weekly portion guidance.";
            default -> "General nutrition fundamentals guide: protein targets, balanced whole-food meals, and daily hydration.";
        };
    }

    private String hmacSha256Hex(String payload, String secret) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec secretKey = new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            mac.init(secretKey);
            byte[] hash = mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to compute payment signature.");
        }
    }
}
