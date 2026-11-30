package com.forkline.projects;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "projects", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"organization_id", "slug"})
})
public class Project {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "organization_id", nullable = false)
    private UUID organizationId;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 100)
    private String slug;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false, length = 20)
    private String visibility = "private";

    @Column(name = "runtime_type", length = 50)
    private String runtimeType = "static";

    @Column(name = "entry_point", length = 100)
    private String entryPoint = "index.html";

    @Column(name = "git_repo_name", length = 100)
    private String gitRepoName;

    @Column(name = "jenkins_job", length = 100)
    private String jenkinsJob;

    @Column(name = "prometheus_job", length = 100)
    private String prometheusJob;

    @Column(name = "grafana_uid", length = 100)
    private String grafanaUid;

    @Column(name = "is_active", nullable = false)
    private boolean active = true;

    @Column(nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public Project() {}

    public Project(UUID organizationId, String name, String slug, String description, String runtimeType) {
        this.organizationId = organizationId;
        this.name = name;
        this.slug = slug;
        this.description = description;
        this.runtimeType = runtimeType != null ? runtimeType : "static";
        this.gitRepoName = slug;
        this.jenkinsJob = slug + "-pipeline";
        this.prometheusJob = slug + "-app";
        this.grafanaUid = slug + "-dashboard";
        this.createdAt = Instant.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getOrganizationId() { return organizationId; }
    public void setOrganizationId(UUID organizationId) { this.organizationId = organizationId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getVisibility() { return visibility; }
    public void setVisibility(String visibility) { this.visibility = visibility; }

    public String getRuntimeType() { return runtimeType; }
    public void setRuntimeType(String runtimeType) { this.runtimeType = runtimeType; }

    public String getEntryPoint() { return entryPoint; }
    public void setEntryPoint(String entryPoint) { this.entryPoint = entryPoint; }

    public String getGitRepoName() { return gitRepoName; }
    public void setGitRepoName(String gitRepoName) { this.gitRepoName = gitRepoName; }

    public String getJenkinsJob() { return jenkinsJob; }
    public void setJenkinsJob(String jenkinsJob) { this.jenkinsJob = jenkinsJob; }

    public String getPrometheusJob() { return prometheusJob; }
    public void setPrometheusJob(String prometheusJob) { this.prometheusJob = prometheusJob; }

    public String getGrafanaUid() { return grafanaUid; }
    public void setGrafanaUid(String grafanaUid) { this.grafanaUid = grafanaUid; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
