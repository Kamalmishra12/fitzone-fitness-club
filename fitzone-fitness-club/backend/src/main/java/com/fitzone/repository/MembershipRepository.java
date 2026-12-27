package com.fitzone.repository;

import com.fitzone.entity.Enums.MembershipStatus;
import com.fitzone.entity.Membership;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MembershipRepository extends JpaRepository<Membership, Long> {
    List<Membership> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Membership> findAllByOrderByCreatedAtDesc();
    long countByStatus(MembershipStatus status);
}
