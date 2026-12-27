package com.fitzone.repository;

import com.fitzone.entity.Enums.DifficultyLevel;
import com.fitzone.entity.WorkoutProgram;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface WorkoutProgramRepository extends JpaRepository<WorkoutProgram, Long> {
    Optional<WorkoutProgram> findBySlug(String slug);
    boolean existsBySlug(String slug);
    List<WorkoutProgram> findByActiveTrueOrderByFeaturedDescIdAsc();
    List<WorkoutProgram> findByFeaturedTrueAndActiveTrueOrderByIdAsc();
    List<WorkoutProgram> findAllByOrderByIdAsc();

    @Query("""
        SELECT p FROM WorkoutProgram p
        WHERE p.active = true
          AND (:category IS NULL OR :category = '' OR LOWER(p.category) = LOWER(:category))
          AND (:difficulty IS NULL OR p.difficultyLevel = :difficulty)
          AND (:search IS NULL OR :search = '' OR LOWER(p.title) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(p.description) LIKE LOWER(CONCAT('%', :search, '%')))
        ORDER BY p.featured DESC, p.id ASC
    """)
    List<WorkoutProgram> searchActive(
        @Param("category") String category,
        @Param("difficulty") DifficultyLevel difficulty,
        @Param("search") String search
    );
}
