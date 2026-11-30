package com.forkline.projects;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProjectRepository extends JpaRepository<Project, UUID> {
    List<Project> findByOrganizationId(UUID organizationId);
    Optional<Project> findByOrganizationIdAndSlug(UUID organizationId, String slug);
    Optional<Project> findBySlug(String slug);
    boolean existsByOrganizationIdAndSlug(UUID organizationId, String slug);
}
