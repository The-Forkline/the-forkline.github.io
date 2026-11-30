package com.forkline.integrations;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface IntegrationRepository extends JpaRepository<Integration, UUID> {
    List<Integration> findByProjectId(UUID projectId);
    Optional<Integration> findByProjectIdAndToolType(UUID projectId, String toolType);
}
