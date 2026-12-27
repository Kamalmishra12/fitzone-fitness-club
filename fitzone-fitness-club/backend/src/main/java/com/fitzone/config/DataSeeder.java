package com.fitzone.config;

import com.fitzone.entity.*;
import com.fitzone.entity.Enums.*;
import com.fitzone.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final TrainerRepository trainerRepository;
    private final WorkoutProgramRepository programRepository;
    private final MembershipPlanRepository planRepository;
    private final MembershipRepository membershipRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final ContactEnquiryRepository enquiryRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed.enabled:true}")
    private boolean seedEnabled;

    @Value("${app.seed.admin-email:admin@fitzoneclub.in}")
    private String adminEmail;

    @Value("${app.seed.admin-password:}")
    private String adminPassword;

    @Value("${app.seed.member-email:rohan@fitzoneclub.in}")
    private String memberEmail;

    @Value("${app.seed.member-password:}")
    private String memberPassword;

    public DataSeeder(
        RoleRepository roleRepository,
        UserRepository userRepository,
        TrainerRepository trainerRepository,
        WorkoutProgramRepository programRepository,
        MembershipPlanRepository planRepository,
        MembershipRepository membershipRepository,
        BookingRepository bookingRepository,
        PaymentRepository paymentRepository,
        ContactEnquiryRepository enquiryRepository,
        PasswordEncoder passwordEncoder
    ) {
        this.roleRepository = roleRepository;
        this.userRepository = userRepository;
        this.trainerRepository = trainerRepository;
        this.programRepository = programRepository;
        this.planRepository = planRepository;
        this.membershipRepository = membershipRepository;
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
        this.enquiryRepository = enquiryRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!seedEnabled) return;

        Role userRole = roleRepository.findByName(RoleName.ROLE_USER)
            .orElseGet(() -> roleRepository.save(new Role(RoleName.ROLE_USER)));
        Role adminRole = roleRepository.findByName(RoleName.ROLE_ADMIN)
            .orElseGet(() -> roleRepository.save(new Role(RoleName.ROLE_ADMIN)));

        seedPlans();
        seedTrainers();
        seedPrograms();
        seedUsersAndDemoActivity(userRole, adminRole);
        seedEnquiries();
    }

    private void seedPlans() {
        if (planRepository.count() > 0) return;

        MembershipPlan basic = new MembershipPlan();
        basic.setName("Basic Plan");
        basic.setTierCode("BASIC");
        basic.setTagline("Essential access to elite strength and cardio equipment.");
        basic.setMonthlyPrice(new BigDecimal("1999.00"));
        basic.setQuarterlyPrice(new BigDecimal("5399.00"));
        basic.setYearlyPrice(new BigDecimal("18999.00"));
        basic.setFeaturesText(String.join("\n",
            "Gym access",
            "General workout guidance",
            "Locker facility",
            "Monthly membership flexibility"
        ));
        basic.setHighlighted(false);
        basic.setActive(true);
        basic.setDisplayOrder(1);

        MembershipPlan premium = new MembershipPlan();
        premium.setName("Premium Plan");
        premium.setTierCode("PREMIUM");
        premium.setTagline("Structured training, nutrition coaching, and high-energy group classes.");
        premium.setMonthlyPrice(new BigDecimal("3499.00"));
        premium.setQuarterlyPrice(new BigDecimal("9499.00"));
        premium.setYearlyPrice(new BigDecimal("32999.00"));
        premium.setFeaturesText(String.join("\n",
            "Full gym access",
            "Personal workout plan",
            "Diet guidance",
            "Group fitness classes",
            "Body composition tracking"
        ));
        premium.setHighlighted(true);
        premium.setActive(true);
        premium.setDisplayOrder(2);

        MembershipPlan elite = new MembershipPlan();
        elite.setName("Elite Plan");
        elite.setTierCode("ELITE");
        elite.setTagline("Dedicated 1-on-1 coaching, custom nutrition, and priority concierge.");
        elite.setMonthlyPrice(new BigDecimal("5999.00"));
        elite.setQuarterlyPrice(new BigDecimal("16499.00"));
        elite.setYearlyPrice(new BigDecimal("57999.00"));
        elite.setFeaturesText(String.join("\n",
            "All Premium benefits",
            "Personal trainer",
            "Customized diet plan",
            "Priority support",
            "Weekly transformation reviews"
        ));
        elite.setHighlighted(false);
        elite.setActive(true);
        elite.setDisplayOrder(3);

        planRepository.saveAll(List.of(basic, premium, elite));
    }

    private void seedTrainers() {
        if (trainerRepository.count() > 0) return;

        Trainer t1 = createTrainer(
            "Arjun Mehta",
            "Strength & Conditioning",
            9,
            "CSCS (NSCA), ACE-CPT, Olympic Weightlifting Lv. 1",
            "Former national-level powerlifter specializing in progressive strength blocks, barbell mechanics, and athletic durability.",
            "arjun.mehta@fitzoneclub.in",
            "+91 98201 44101",
            "/images/trainer_arjun.jpg",
            true
        );
        Trainer t2 = createTrainer(
            "Priya Nair",
            "Weight Loss & HIIT",
            7,
            "NASM-CPT, Precision Nutrition Lv. 1, CrossFit L1",
            "High-energy transformation specialist helping busy professionals drop body fat sustainably through metabolic conditioning and habit coaching.",
            "priya.nair@fitzoneclub.in",
            "+91 98201 44102",
            "/images/trainer_priya.jpg",
            true
        );
        Trainer t3 = createTrainer(
            "Vikram Rathore",
            "Bodybuilding & Nutrition",
            11,
            "ISSA Master Trainer, Sports Nutrition Specialist",
            "Hypertrophy and physique architect known for biomechanics-driven programming, contest prep protocols, and macro-aligned Indian meal planning.",
            "vikram.rathore@fitzoneclub.in",
            "+91 98201 44103",
            "/images/trainer_vikram.jpg",
            true
        );
        Trainer t4 = createTrainer(
            "Ananya Deshmukh",
            "Yoga & Mobility",
            6,
            "RYT-500 Yoga Alliance, FRC Mobility Specialist",
            "Blends traditional Ashtanga flow with modern joint-mobility science to improve posture, recovery speed, core control, and breathwork.",
            "ananya.deshmukh@fitzoneclub.in",
            "+91 98201 44104",
            "/images/trainer_ananya.jpg",
            true
        );

        trainerRepository.saveAll(List.of(t1, t2, t3, t4));
    }

    private Trainer createTrainer(
        String name, String spec, int exp, String certs, String bio,
        String email, String phone, String imageUrl, boolean featured
    ) {
        Trainer t = new Trainer();
        t.setName(name);
        t.setSpecialization(spec);
        t.setExperienceYears(exp);
        t.setCertifications(certs);
        t.setBio(bio);
        t.setEmail(email);
        t.setPhone(phone);
        t.setImageUrl(imageUrl);
        t.setAvailable(true);
        t.setFeatured(featured);
        return t;
    }

    private void seedPrograms() {
        if (programRepository.count() > 0) return;

        programRepository.saveAll(List.of(
            createProgram(
                "Weight Loss", "weight-loss", "Fat Loss",
                "High-output metabolic circuits combining battle ropes, sled pushes, kettlebell complexes, and structured zone-2 cardio to incinerate calories while preserving lean muscle.",
                "45–60 mins / session", DifficultyLevel.ALL_LEVELS,
                "Mon, Wed, Fri • 6:30 AM & 7:00 PM", "550–750 kcal",
                "/images/program_weight_loss.jpg", true
            ),
            createProgram(
                "Muscle Building", "muscle-building", "Hypertrophy",
                "Periodized hypertrophy splits engineered for progressive overload, mechanical tension, and optimal recovery across every major muscle group.",
                "60–75 mins / session", DifficultyLevel.INTERMEDIATE,
                "Mon–Sat • Flexible Floor Blocks", "400–550 kcal",
                "/images/program_muscle.jpg", true
            ),
            createProgram(
                "Strength Training", "strength-training", "Strength",
                "Master the squat, bench press, deadlift, and overhead press under calibrated barbells with technique coaching and tracked percentage-based progressions.",
                "60–75 mins / session", DifficultyLevel.ADVANCED,
                "Tue, Thu, Sat • 7:00 AM & 6:00 PM", "380–500 kcal",
                "/images/program_strength.jpg", true
            ),
            createProgram(
                "Cardio Training", "cardio-training", "Endurance",
                "Interval sprints on curved manual treadmills, rowing ergometers, and assault bikes designed to elevate VO2 max and cardiovascular stamina.",
                "35–45 mins / session", DifficultyLevel.BEGINNER,
                "Daily • 7:30 AM & 6:30 PM", "450–650 kcal",
                "/images/program_cardio.jpg", false
            ),
            createProgram(
                "CrossFit", "crossfit", "Functional",
                "Community-driven functional conditioning blending gymnastics rings, kettlebells, barbell cycling, and daily benchmark WODs scaled to your fitness level.",
                "60 mins / session", DifficultyLevel.INTERMEDIATE,
                "Mon–Sat • 6:00 AM, 8:00 AM & 7:30 PM", "600–850 kcal",
                "/images/program_crossfit.jpg", true
            ),
            createProgram(
                "Yoga & Flexibility", "yoga-flexibility", "Mobility",
                "Restore joint range of motion, decompress the spine, and cultivate mental clarity inside our tranquil dark-mode studio with guided breathwork and Vinyasa flows.",
                "50 mins / session", DifficultyLevel.ALL_LEVELS,
                "Tue, Thu, Sun • 7:00 AM & 5:30 PM", "180–280 kcal",
                "/images/program_yoga.jpg", false
            ),
            createProgram(
                "Personal Training", "personal-training", "1-on-1 Coaching",
                "Fully bespoke programming, form correction, injury-aware progressions, and weekly accountability check-ins with a dedicated FITZONE master coach.",
                "60 mins / 1-on-1", DifficultyLevel.ALL_LEVELS,
                "By Appointment • 5:30 AM – 10:00 PM", "Tailored",
                "/images/program_personal_training.jpg", false
            )
        ));
    }

    private WorkoutProgram createProgram(
        String title, String slug, String category, String desc, String duration,
        DifficultyLevel level, String schedule, String calories, String imageUrl, boolean featured
    ) {
        WorkoutProgram p = new WorkoutProgram();
        p.setTitle(title);
        p.setSlug(slug);
        p.setCategory(category);
        p.setDescription(desc);
        p.setDuration(duration);
        p.setDifficultyLevel(level);
        p.setScheduleSummary(schedule);
        p.setCaloriesBurn(calories);
        p.setImageUrl(imageUrl);
        p.setFeatured(featured);
        p.setActive(true);
        return p;
    }

    private void seedUsersAndDemoActivity(Role userRole, Role adminRole) {
        if (!userRepository.existsByEmailIgnoreCase(adminEmail) && adminPassword != null && !adminPassword.isBlank()) {
            User admin = new User();
            admin.setFullName("FITZONE Club Admin");
            admin.setEmail(adminEmail.toLowerCase());
            admin.setPhone("+91 98201 00001");
            admin.setPassword(passwordEncoder.encode(adminPassword));
            admin.setEnabled(true);
            admin.getRoles().add(adminRole);
            admin.getRoles().add(userRole);
            userRepository.save(admin);
            log.info("Seeded admin account: {}", adminEmail);
        } else if (!userRepository.existsByEmailIgnoreCase(adminEmail)) {
            log.info("SEED_ADMIN_PASSWORD not provided; skipping automatic admin seed. Set SEED_ADMIN_PASSWORD to seed admin account.");
        }

        if (!userRepository.existsByEmailIgnoreCase(memberEmail) && memberPassword != null && !memberPassword.isBlank()) {
            User member = new User();
            member.setFullName("Rohan Sharma");
            member.setEmail(memberEmail.toLowerCase());
            member.setPhone("+91 98765 12345");
            member.setPassword(passwordEncoder.encode(memberPassword));
            member.setGender("Male");
            member.setAge(28);
            member.setHeightCm(178.0);
            member.setWeightKg(76.5);
            member.setFitnessGoal("Build lean muscle and improve deadlift strength");
            member.setEnabled(true);
            member.getRoles().add(userRole);
            member = userRepository.save(member);

            MembershipPlan premium = planRepository.findByTierCodeIgnoreCase("PREMIUM").orElse(null);
            MembershipPlan basic = planRepository.findByTierCodeIgnoreCase("BASIC").orElse(null);
            Trainer arjun = trainerRepository.findAll().stream().findFirst().orElse(null);

            if (premium != null && membershipRepository.count() == 0) {
                Membership active = new Membership();
                active.setUser(member);
                active.setPlan(premium);
                active.setTrainer(arjun);
                active.setDurationType(DurationType.QUARTERLY);
                active.setStartDate(LocalDate.now().minusDays(22));
                active.setEndDate(LocalDate.now().plusDays(68));
                active.setStatus(MembershipStatus.ACTIVE);
                active.setWorkoutPlanDetails("Day 1: Push Strength | Day 2: Pull Hypertrophy | Day 3: Lower Power | Day 4: Conditioning + Core | Day 5: Mobility Flow");
                active.setDietPlanDetails("2,450 kcal/day • 160g Protein • 260g Carbs • 75g Fats • 3.5L Hydration");
                membershipRepository.save(active);

                if (basic != null) {
                    Membership expired = new Membership();
                    expired.setUser(member);
                    expired.setPlan(basic);
                    expired.setDurationType(DurationType.MONTHLY);
                    expired.setStartDate(LocalDate.now().minusDays(120));
                    expired.setEndDate(LocalDate.now().minusDays(90));
                    expired.setStatus(MembershipStatus.EXPIRED);
                    expired.setWorkoutPlanDetails("3-Day Full-Body Foundation Program");
                    membershipRepository.save(expired);
                }

                Booking confirmedBooking = new Booking();
                confirmedBooking.setBookingCode("FZ-DEMO1024");
                confirmedBooking.setUser(member);
                confirmedBooking.setPlan(premium);
                confirmedBooking.setTrainer(arjun);
                confirmedBooking.setDurationType(DurationType.QUARTERLY);
                confirmedBooking.setAmount(premium.getQuarterlyPrice());
                confirmedBooking.setCurrency("INR");
                confirmedBooking.setStatus(BookingStatus.CONFIRMED);
                confirmedBooking.setPreferredStartDate(LocalDate.now().minusDays(22));
                confirmedBooking.setNotes("Morning slot preferred (7:00 AM).");
                confirmedBooking = bookingRepository.save(confirmedBooking);

                Payment verifiedPayment = new Payment();
                verifiedPayment.setBooking(confirmedBooking);
                verifiedPayment.setProvider(PaymentProvider.OFFLINE);
                verifiedPayment.setProviderPaymentId("DESK-REC-1024");
                verifiedPayment.setAmount(premium.getQuarterlyPrice());
                verifiedPayment.setCurrency("INR");
                verifiedPayment.setStatus(PaymentStatus.PAID);
                verifiedPayment.setPaidAt(Instant.now().minus(22, ChronoUnit.DAYS));
                paymentRepository.save(verifiedPayment);
            }
            log.info("Seeded demo member account: {}", memberEmail);
        }
    }

    private void seedEnquiries() {
        if (enquiryRepository.count() > 0) return;

        ContactEnquiry e1 = new ContactEnquiry();
        e1.setName("Siddharth Verma");
        e1.setEmail("siddharth.v@example.com");
        e1.setPhone("+91 98111 22334");
        e1.setSubject("Corporate Group Membership");
        e1.setMessage("Hi FITZONE team, we are looking for 12 quarterly memberships for our engineering team in Indiranagar. Could you share corporate options?");
        e1.setEnquiryType(EnquiryType.GENERAL);
        e1.setStatus(EnquiryStatus.NEW);

        ContactEnquiry e2 = new ContactEnquiry();
        e2.setName("Meera Kulkarni");
        e2.setEmail("meera.k@example.com");
        e2.setPhone("+91 99002 33445");
        e2.setSubject("Trial Mobility Session");
        e2.setMessage("Interested in booking an evening Yoga & Flexibility trial session with Ananya this week.");
        e2.setEnquiryType(EnquiryType.TRAINER_BOOKING);
        e2.setStatus(EnquiryStatus.IN_PROGRESS);
        trainerRepository.findAll().stream()
            .filter(t -> t.getName().contains("Ananya"))
            .findFirst()
            .ifPresent(e2::setTrainer);

        enquiryRepository.saveAll(List.of(e1, e2));
    }
}
