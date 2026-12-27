package com.fitzone.repository;

import com.fitzone.entity.Enums.RoleName;
import com.fitzone.entity.Role;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RoleRepository extends JpaRepository<Role, Long> {
    Optional<Role> findByName(RoleName name);
}
