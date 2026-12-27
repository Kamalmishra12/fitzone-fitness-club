package com.fitzone.service;

import com.fitzone.dto.CatalogDtos.*;
import com.fitzone.entity.ContactEnquiry;
import com.fitzone.entity.Enums.DifficultyLevel;
import com.fitzone.entity.Enums.EnquiryStatus;
import com.fitzone.entity.Enums.EnquiryType;
import com.fitzone.entity.Trainer;
import com.fitzone.exception.ResourceNotFoundException;
import com.fitzone.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
public class CatalogService {

    private final WorkoutProgramRepository programRepository;
    private final TrainerRepository trainerRepository;
    private final MembershipPlanRepository planRepository;
    private final UserRepository userRepository;
    private final ContactEnquiryRepository enquiryRepository;

    public CatalogService(
        WorkoutProgramRepository programRepository,
        TrainerRepository trainerRepository,
        MembershipPlanRepository planRepository,
        UserRepository userRepository,
        ContactEnquiryRepository enquiryRepository
    ) {
        this.programRepository = programRepository;
        this.trainerRepository = trainerRepository;
        this.planRepository = planRepository;
        this.userRepository = userRepository;
        this.enquiryRepository = enquiryRepository;
    }

    public HomeResponse getHomeData() {
        long liveUsers = userRepository.count();
        long liveTrainers = trainerRepository.count();
        long livePrograms = programRepository.count();

        StatsDto stats = new StatsDto(
            "1000+",
            "15+",
            "20+",
            "5+",
            liveUsers,
            liveTrainers,
            livePrograms
        );

        List<WorkoutProgramDto> featuredPrograms = programRepository.findByFeaturedTrueAndActiveTrueOrderByIdAsc()
            .stream().map(DtoMapper::toProgramDto).toList();
        List<TrainerDto> featuredTrainers = trainerRepository.findByFeaturedTrueAndAvailableTrueOrderByIdAsc()
            .stream().map(DtoMapper::toTrainerDto).toList();
        List<MembershipPlanDto> plans = planRepository.findByActiveTrueOrderByDisplayOrderAscIdAsc()
            .stream().map(DtoMapper::toPlanDto).toList();

        return new HomeResponse(stats, featuredPrograms, featuredTrainers, plans);
    }

    public List<WorkoutProgramDto> getPrograms(String category, DifficultyLevel difficulty, String search) {
        if ((category == null || category.isBlank()) && difficulty == null && (search == null || search.isBlank())) {
            return programRepository.findByActiveTrueOrderByFeaturedDescIdAsc()
                .stream().map(DtoMapper::toProgramDto).toList();
        }
        return programRepository.searchActive(
            category != null ? category.trim() : null,
            difficulty,
            search != null ? search.trim() : null
        ).stream().map(DtoMapper::toProgramDto).toList();
    }

    public WorkoutProgramDto getProgramBySlug(String slug) {
        return programRepository.findBySlug(slug)
            .map(DtoMapper::toProgramDto)
            .orElseThrow(() -> new ResourceNotFoundException("Workout program not found."));
    }

    public List<TrainerDto> getTrainers(boolean featuredOnly) {
        List<Trainer> list = featuredOnly
            ? trainerRepository.findByFeaturedTrueAndAvailableTrueOrderByIdAsc()
            : trainerRepository.findByAvailableTrueOrderByFeaturedDescIdAsc();
        return list.stream().map(DtoMapper::toTrainerDto).toList();
    }

    public TrainerDto getTrainerById(Long id) {
        return trainerRepository.findById(id)
            .map(DtoMapper::toTrainerDto)
            .orElseThrow(() -> new ResourceNotFoundException("Trainer not found."));
    }

    public List<MembershipPlanDto> getActivePlans() {
        return planRepository.findByActiveTrueOrderByDisplayOrderAscIdAsc()
            .stream().map(DtoMapper::toPlanDto).toList();
    }

    public BmiResponse calculateBmi(BmiRequest req) {
        double heightMeters = req.heightCm() / 100.0;
        double rawBmi = req.weightKg() / (heightMeters * heightMeters);
        double rounded = BigDecimal.valueOf(rawBmi).setScale(1, RoundingMode.HALF_UP).doubleValue();

        String category;
        String statusCode;
        String recommendation;
        String suggestedProgram;

        if (rounded < 18.5) {
            category = "Underweight";
            statusCode = "UNDERWEIGHT";
            recommendation = "Focus on a nutrient-dense calorie surplus paired with progressive resistance training 3-4 days per week to build lean muscle safely.";
            suggestedProgram = "Muscle Building";
        } else if (rounded < 25.0) {
            category = "Normal weight";
            statusCode = "NORMAL";
            recommendation = "Great balance! Maintain your momentum with a structured mix of strength training, cardiovascular conditioning, and mobility sessions.";
            suggestedProgram = "Strength Training";
        } else if (rounded < 30.0) {
            category = "Overweight";
            statusCode = "OVERWEIGHT";
            recommendation = "Combine sustainable calorie control with metabolic conditioning, full-body strength circuits, and daily step targets for steady fat loss.";
            suggestedProgram = "Weight Loss";
        } else {
            category = "Obesity";
            statusCode = "OBESITY";
            recommendation = "Prioritize low-impact cardio, joint-friendly guided strength work, and personalized nutrition coaching. Consider consulting a healthcare professional before high-intensity workouts.";
            suggestedProgram = "Personal Training";
        }

        return new BmiResponse(rounded, category, statusCode, recommendation, suggestedProgram);
    }

    @Transactional
    public ContactEnquiryDto submitEnquiry(ContactEnquiryRequest req) {
        ContactEnquiry enquiry = new ContactEnquiry();
        enquiry.setName(req.name().trim());
        enquiry.setEmail(req.email().trim().toLowerCase());
        enquiry.setPhone(req.phone().trim());
        enquiry.setSubject(req.subject() != null ? req.subject().trim() : "General Enquiry");
        enquiry.setMessage(req.message().trim());
        enquiry.setEnquiryType(req.enquiryType() != null ? req.enquiryType() : EnquiryType.GENERAL);
        enquiry.setStatus(EnquiryStatus.NEW);

        if (req.trainerId() != null) {
            Trainer trainer = trainerRepository.findById(req.trainerId())
                .orElseThrow(() -> new ResourceNotFoundException("Selected trainer not found."));
            enquiry.setTrainer(trainer);
            if (req.enquiryType() == null) {
                enquiry.setEnquiryType(EnquiryType.TRAINER_BOOKING);
            }
            if (req.subject() == null || req.subject().isBlank()) {
                enquiry.setSubject("Trainer Booking Request: " + trainer.getName());
            }
        }

        return DtoMapper.toEnquiryDto(enquiryRepository.save(enquiry));
    }

    public List<ContactEnquiryDto> getEnquiriesByEmail(String email) {
        return enquiryRepository.findByEmailIgnoreCaseOrderByCreatedAtDesc(email)
            .stream().map(DtoMapper::toEnquiryDto).toList();
    }
}
