package com.fitzone.repository;

import com.fitzone.entity.ContactEnquiry;
import com.fitzone.entity.Enums.EnquiryStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ContactEnquiryRepository extends JpaRepository<ContactEnquiry, Long> {
    List<ContactEnquiry> findAllByOrderByCreatedAtDesc();
    List<ContactEnquiry> findByEmailIgnoreCaseOrderByCreatedAtDesc(String email);
    long countByStatus(EnquiryStatus status);
}
