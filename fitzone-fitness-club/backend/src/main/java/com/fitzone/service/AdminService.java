package com.fitzone.service;

import com.fitzone.dto.AdminDtos.*;
import com.fitzone.dto.AuthDtos.UserDto;
import com.fitzone.dto.BookingDtos.BookingDto;
import com.fitzone.dto.BookingDtos.MembershipDto;
import com.fitzone.dto.CatalogDtos.*;
import com.fitzone.entity.*;
import com.fitzone.entity.Enums.*;
import com.fitzone.exception.BadRequestException;
import com.fitzone.exception.ResourceNotFoundException;
import com.fitzone.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.YearMonth;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final TrainerRepository trainerRepository;
    private final WorkoutProgramRepository programRepository;
    private final MembershipPlanRepository planRepository;
    private final MembershipRepository membershipRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final ContactEnquiryRepository enquiryRepository;
    private final BookingPaymentService bookingPaymentService;

    public AdminService(
        UserRepository userRepository,
        TrainerRepository trainerRepository,
        WorkoutProgramRepository programRepository,
        MembershipPlanRepository planRepository,
        MembershipRepository membershipRepository,
        BookingRepository bookingRepository,
        PaymentRepository paymentRepository,
        ContactEnquiryRepository enquiryRepository,
        BookingPaymentService bookingPaymentService
    ) {
        this.userRepository = userRepository;
        this.trainerRepository = trainerRepository;
        this.programRepository = programRepository;
        this.planRepository = planRepository;
        this.membershipRepository = membershipRepository;
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
        this.enquiryRepository = enquiryRepository;
        this.bookingPaymentService = bookingPaymentService;
    }

    public AdminDashboardDto getDashboard() {
        long totalMembers = userRepository.count();
        long activeMemberships = membershipRepository.countByStatus(MembershipStatus.ACTIVE);
        long expiredMemberships = membershipRepository.countByStatus(MembershipStatus.EXPIRED);
        long totalTrainers = trainerRepository.count();
        long totalPrograms = programRepository.count();
        long pendingBookings = bookingRepository.countByStatus(BookingStatus.PENDING);
        long newEnquiries = enquiryRepository.countByStatus(EnquiryStatus.NEW);

        BigDecimal confirmedRevenue = paymentRepository.sumConfirmedRevenue();
        BigDecimal pendingVolume = paymentRepository.findByStatusOrderByCreatedAtDesc(PaymentStatus.AWAITING_PROVIDER_CONFIRMATION)
            .stream()
            .map(Payment::getAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<Payment> paidPayments = paymentRepository.findByStatusOrderByCreatedAtDesc(PaymentStatus.PAID);
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("MMM yy");
        Map<YearMonth, BigDecimal> revByMonth = new LinkedHashMap<>();
        Map<YearMonth, Long> countByMonth = new LinkedHashMap<>();
        YearMonth now = YearMonth.now(ZoneOffset.UTC);
        for (int i = 5; i >= 0; i--) {
            YearMonth ym = now.minusMonths(i);
            revByMonth.put(ym, BigDecimal.ZERO);
            countByMonth.put(ym, 0L);
        }
        for (Payment p : paidPayments) {
            Instant ref = p.getPaidAt() != null ? p.getPaidAt() : p.getCreatedAt();
            YearMonth ym = YearMonth.from(ref.atZone(ZoneOffset.UTC));
            if (revByMonth.containsKey(ym)) {
                revByMonth.put(ym, revByMonth.get(ym).add(p.getAmount()));
                countByMonth.put(ym, countByMonth.get(ym) + 1);
            }
        }
        List<MonthlyRevenuePoint> overview = revByMonth.entrySet().stream()
            .map(e -> new MonthlyRevenuePoint(e.getKey().format(fmt), e.getValue(), countByMonth.get(e.getKey())))
            .toList();

        return new AdminDashboardDto(
            totalMembers,
            activeMemberships,
            expiredMemberships,
            totalTrainers,
            totalPrograms,
            pendingBookings,
            newEnquiries,
            confirmedRevenue != null ? confirmedRevenue : BigDecimal.ZERO,
            pendingVolume,
            bookingPaymentService.isRazorpayConfigured(),
            overview
        );
    }

    // Users
    public List<UserDto> listUsers() {
        return userRepository.findAllByOrderByCreatedAtDesc().stream()
            .map(DtoMapper::toUserDto).toList();
    }

    @Transactional
    public UserDto updateUserStatus(Long id, boolean enabled, String actingAdminEmail) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        if (user.getEmail().equalsIgnoreCase(actingAdminEmail) && !enabled) {
            throw new BadRequestException("You cannot disable your own admin account.");
        }
        user.setEnabled(enabled);
        return DtoMapper.toUserDto(userRepository.save(user));
    }

    @Transactional
    public void deleteUser(Long id, String actingAdminEmail) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        if (user.getEmail().equalsIgnoreCase(actingAdminEmail)) {
            throw new BadRequestException("You cannot delete your own admin account.");
        }
        userRepository.delete(user);
    }

    // Trainers
    public List<TrainerDto> listTrainers() {
        return trainerRepository.findAllByOrderByFeaturedDescIdAsc().stream()
            .map(DtoMapper::toTrainerDto).toList();
    }

    @Transactional
    public TrainerDto createTrainer(TrainerRequest req) {
        Trainer t = new Trainer();
        applyTrainerRequest(t, req);
        return DtoMapper.toTrainerDto(trainerRepository.save(t));
    }

    @Transactional
    public TrainerDto updateTrainer(Long id, TrainerRequest req) {
        Trainer t = trainerRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Trainer not found."));
        applyTrainerRequest(t, req);
        return DtoMapper.toTrainerDto(trainerRepository.save(t));
    }

    @Transactional
    public void deleteTrainer(Long id) {
        if (!trainerRepository.existsById(id)) {
            throw new ResourceNotFoundException("Trainer not found.");
        }
        trainerRepository.deleteById(id);
    }

    private void applyTrainerRequest(Trainer t, TrainerRequest req) {
        t.setName(req.name().trim());
        t.setSpecialization(req.specialization().trim());
        t.setExperienceYears(req.experienceYears());
        t.setCertifications(req.certifications().trim());
        t.setBio(req.bio().trim());
        t.setEmail(req.email() != null ? req.email().trim() : null);
        t.setPhone(req.phone() != null ? req.phone().trim() : null);
        t.setImageUrl(req.imageUrl() != null && !req.imageUrl().isBlank() ? req.imageUrl().trim() : "/images/trainer_arjun.jpg");
        t.setAvailable(req.available() == null || req.available());
        t.setFeatured(Boolean.TRUE.equals(req.featured()));
    }

    // Programs
    public List<WorkoutProgramDto> listPrograms() {
        return programRepository.findAllByOrderByIdAsc().stream()
            .map(DtoMapper::toProgramDto).toList();
    }

    @Transactional
    public WorkoutProgramDto createProgram(WorkoutProgramRequest req) {
        WorkoutProgram p = new WorkoutProgram();
        String slug = toSlug(req.slug() != null && !req.slug().isBlank() ? req.slug() : req.title());
        if (programRepository.existsBySlug(slug)) {
            throw new BadRequestException("A workout program with slug '" + slug + "' already exists.");
        }
        p.setSlug(slug);
        applyProgramRequest(p, req);
        return DtoMapper.toProgramDto(programRepository.save(p));
    }

    @Transactional
    public WorkoutProgramDto updateProgram(Long id, WorkoutProgramRequest req) {
        WorkoutProgram p = programRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Workout program not found."));
        if (req.slug() != null && !req.slug().isBlank()) {
            String newSlug = toSlug(req.slug());
            if (!newSlug.equals(p.getSlug()) && programRepository.existsBySlug(newSlug)) {
                throw new BadRequestException("Slug '" + newSlug + "' is already in use.");
            }
            p.setSlug(newSlug);
        }
        applyProgramRequest(p, req);
        return DtoMapper.toProgramDto(programRepository.save(p));
    }

    @Transactional
    public void deleteProgram(Long id) {
        if (!programRepository.existsById(id)) {
            throw new ResourceNotFoundException("Workout program not found.");
        }
        programRepository.deleteById(id);
    }

    private void applyProgramRequest(WorkoutProgram p, WorkoutProgramRequest req) {
        p.setTitle(req.title().trim());
        p.setCategory(req.category().trim());
        p.setDescription(req.description().trim());
        p.setDuration(req.duration().trim());
        p.setDifficultyLevel(req.difficultyLevel());
        p.setScheduleSummary(req.scheduleSummary() != null ? req.scheduleSummary().trim() : null);
        p.setCaloriesBurn(req.caloriesBurn() != null ? req.caloriesBurn().trim() : null);
        p.setImageUrl(req.imageUrl() != null && !req.imageUrl().isBlank() ? req.imageUrl().trim() : "/images/program_strength.jpg");
        p.setFeatured(Boolean.TRUE.equals(req.featured()));
        p.setActive(req.active() == null || req.active());
    }

    // Plans
    public List<MembershipPlanDto> listPlans() {
        return planRepository.findAllByOrderByDisplayOrderAscIdAsc().stream()
            .map(DtoMapper::toPlanDto).toList();
    }

    @Transactional
    public MembershipPlanDto createPlan(MembershipPlanRequest req) {
        String code = req.tierCode().trim().toUpperCase();
        if (planRepository.existsByTierCodeIgnoreCase(code)) {
            throw new BadRequestException("A membership plan with tier code '" + code + "' already exists.");
        }
        MembershipPlan p = new MembershipPlan();
        p.setTierCode(code);
        applyPlanRequest(p, req);
        return DtoMapper.toPlanDto(planRepository.save(p));
    }

    @Transactional
    public MembershipPlanDto updatePlan(Long id, MembershipPlanRequest req) {
        MembershipPlan p = planRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Membership plan not found."));
        String code = req.tierCode().trim().toUpperCase();
        if (!code.equalsIgnoreCase(p.getTierCode()) && planRepository.existsByTierCodeIgnoreCase(code)) {
            throw new BadRequestException("Tier code '" + code + "' is already used by another plan.");
        }
        p.setTierCode(code);
        applyPlanRequest(p, req);
        return DtoMapper.toPlanDto(planRepository.save(p));
    }

    @Transactional
    public void deletePlan(Long id) {
        if (!planRepository.existsById(id)) {
            throw new ResourceNotFoundException("Membership plan not found.");
        }
        planRepository.deleteById(id);
    }

    private void applyPlanRequest(MembershipPlan p, MembershipPlanRequest req) {
        p.setName(req.name().trim());
        p.setTagline(req.tagline() != null ? req.tagline().trim() : null);
        p.setMonthlyPrice(req.monthlyPrice());
        p.setQuarterlyPrice(req.quarterlyPrice());
        p.setYearlyPrice(req.yearlyPrice());
        String features = String.join("\n", req.features().stream()
            .map(String::trim)
            .filter(s -> !s.isEmpty())
            .toList());
        p.setFeaturesText(features);
        p.setHighlighted(Boolean.TRUE.equals(req.highlighted()));
        p.setActive(req.active() == null || req.active());
        p.setDisplayOrder(req.displayOrder() != null ? req.displayOrder() : 1);
    }

    // Bookings & Memberships
    public List<BookingDto> listBookings() {
        return bookingRepository.findAllByOrderByCreatedAtDesc().stream()
            .map(DtoMapper::toBookingDto).toList();
    }

    @Transactional
    public BookingDto updateBookingStatus(Long bookingId, AdminBookingStatusRequest req) {
        Booking booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new ResourceNotFoundException("Booking not found."));

        if (req.trainerId() != null) {
            Trainer trainer = trainerRepository.findById(req.trainerId())
                .orElseThrow(() -> new ResourceNotFoundException("Trainer not found."));
            booking.setTrainer(trainer);
        }

        if (req.bookingStatus() != null) {
            booking.setStatus(req.bookingStatus());
        }

        Payment payment = booking.getPayment();
        if (payment != null) {
            if (req.paymentProvider() != null) {
                payment.setProvider(req.paymentProvider());
            }
            if (req.paymentStatus() != null) {
                payment.setStatus(req.paymentStatus());
                if (req.paymentStatus() == PaymentStatus.PAID && payment.getPaidAt() == null) {
                    payment.setPaidAt(Instant.now());
                    payment.setFailureReason(null);
                    if (req.referenceNote() != null && !req.referenceNote().isBlank()) {
                        payment.setProviderPaymentId(req.referenceNote().trim());
                    }
                } else if (req.paymentStatus() == PaymentStatus.FAILED && req.referenceNote() != null) {
                    payment.setFailureReason(req.referenceNote().trim());
                }
            }
            paymentRepository.save(payment);
        }

        bookingRepository.save(booking);

        // Activate membership only when booking is confirmed AND payment is confirmed PAID.
        boolean paymentConfirmed = booking.getPayment() != null && booking.getPayment().getStatus() == PaymentStatus.PAID;
        if (booking.getStatus() == BookingStatus.CONFIRMED && paymentConfirmed) {
            boolean alreadyActiveForPlan = membershipRepository.findByUserIdOrderByCreatedAtDesc(booking.getUser().getId())
                .stream()
                .anyMatch(m -> m.getStatus() == MembershipStatus.ACTIVE
                    && m.getPlan().getId().equals(booking.getPlan().getId())
                    && m.getStartDate().equals(booking.getPreferredStartDate()));
            if (!alreadyActiveForPlan) {
                bookingPaymentService.activateMembershipForBooking(booking, req.workoutPlanDetails(), req.dietPlanDetails());
            }
        }

        return DtoMapper.toBookingDto(booking);
    }

    public List<MembershipDto> listMemberships() {
        return membershipRepository.findAllByOrderByCreatedAtDesc().stream()
            .map(DtoMapper::toMembershipDto).toList();
    }

    @Transactional
    public MembershipDto updateMembership(Long id, AdminMembershipUpdateRequest req) {
        Membership m = membershipRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Membership not found."));
        if (req.status() != null) {
            m.setStatus(req.status());
        }
        if (req.trainerId() != null) {
            Trainer t = trainerRepository.findById(req.trainerId())
                .orElseThrow(() -> new ResourceNotFoundException("Trainer not found."));
            m.setTrainer(t);
        }
        if (req.workoutPlanDetails() != null) {
            m.setWorkoutPlanDetails(req.workoutPlanDetails().trim());
        }
        if (req.dietPlanDetails() != null) {
            m.setDietPlanDetails(req.dietPlanDetails().trim());
        }
        return DtoMapper.toMembershipDto(membershipRepository.save(m));
    }

    // Enquiries
    public List<ContactEnquiryDto> listEnquiries() {
        return enquiryRepository.findAllByOrderByCreatedAtDesc().stream()
            .map(DtoMapper::toEnquiryDto).toList();
    }

    @Transactional
    public ContactEnquiryDto updateEnquiry(Long id, AdminEnquiryUpdateRequest req) {
        ContactEnquiry e = enquiryRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Enquiry not found."));
        e.setStatus(req.status());
        if (req.adminNotes() != null) {
            e.setAdminNotes(req.adminNotes().trim());
        }
        return DtoMapper.toEnquiryDto(enquiryRepository.save(e));
    }

    private String toSlug(String input) {
        return input.toLowerCase()
            .replaceAll("[^a-z0-9]+", "-")
            .replaceAll("(^-|-$)", "");
    }
}
