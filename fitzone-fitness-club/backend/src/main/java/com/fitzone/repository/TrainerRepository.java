package com.fitzone.repository;

import com.fitzone.entity.Trainer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TrainerRepository extends JpaRepository<Trainer, Long> {
    List<Trainer> findByAvailableTrueOrderByFeaturedDescIdAsc();
    List<Trainer> findByFeaturedTrueAndAvailableTrueOrderByIdAsc();
    List<Trainer> findAllByOrderByFeaturedDescIdAsc();
}
