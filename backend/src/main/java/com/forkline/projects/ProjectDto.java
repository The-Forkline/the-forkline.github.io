package com.forkline.projects;

import java.time.Instant;
import java.util.UUID;

public record ProjectDto(
    UUID id,
    UUID organizationId,
    String name,
    String slug,
    String description,
    String visibility,
    String runtimeType,
    String entryPoint,
    String gitRepoName,
    String jenkinsJob,
    String prometheusJob,
    String grafanaUid,
    boolean active,
    Instant createdAt
) {
    public static ProjectDto fromEntity(Project p) {
        return new ProjectDto(
            p.getId(),
            p.getOrganizationId(),
            p.getName(),
            p.getSlug(),
            p.getDescription(),
            p.getVisibility(),
            p.getRuntimeType(),
            p.getEntryPoint(),
            p.getGitRepoName(),
            p.getJenkinsJob(),
            p.getPrometheusJob(),
            p.getGrafanaUid(),
            p.isActive(),
            p.getCreatedAt()
        );
    }
}
