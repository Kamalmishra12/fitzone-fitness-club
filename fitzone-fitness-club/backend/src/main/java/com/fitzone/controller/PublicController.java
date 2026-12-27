package com.fitzone.controller;

import com.fitzone.dto.CatalogDtos.*;
import com.fitzone.entity.Enums.DifficultyLevel;
import com.fitzone.service.CatalogService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/public")
public class PublicController {

    private final CatalogService catalogService;

    public PublicController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping("/home")
    public ResponseEntity<HomeResponse> getHome() {
        return ResponseEntity.ok(catalogService.getHomeData());
    }

    @GetMapping("/programs")
    public ResponseEntity<List<WorkoutProgramDto>> getPrograms(
        @RequestParam(required = false) String category,
        @RequestParam(required = false) DifficultyLevel difficulty,
        @RequestParam(required = false) String search
    ) {
        return ResponseEntity.ok(catalogService.getPrograms(category, difficulty, search));
    }

    @GetMapping("/programs/{slug}")
    public ResponseEntity<WorkoutProgramDto> getProgramBySlug(@PathVariable String slug) {
        return ResponseEntity.ok(catalogService.getProgramBySlug(slug));
    }

    @GetMapping("/trainers")
    public ResponseEntity<List<TrainerDto>> getTrainers(
        @RequestParam(defaultValue = "false") boolean featured
    ) {
        return ResponseEntity.ok(catalogService.getTrainers(featured));
    }

    @GetMapping("/trainers/{id}")
    public ResponseEntity<TrainerDto> getTrainerById(@PathVariable Long id) {
        return ResponseEntity.ok(catalogService.getTrainerById(id));
    }

    @GetMapping("/plans")
    public ResponseEntity<List<MembershipPlanDto>> getPlans() {
        return ResponseEntity.ok(catalogService.getActivePlans());
    }

    @PostMapping("/bmi")
    public ResponseEntity<BmiResponse> calculateBmi(@Valid @RequestBody BmiRequest request) {
        return ResponseEntity.ok(catalogService.calculateBmi(request));
    }

    @PostMapping("/enquiries")
    public ResponseEntity<ContactEnquiryDto> submitEnquiry(@Valid @RequestBody ContactEnquiryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(catalogService.submitEnquiry(request));
    }
}
