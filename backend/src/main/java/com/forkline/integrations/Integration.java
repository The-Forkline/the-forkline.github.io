package com.forkline.integrations;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "integrations", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"project_id", "tool_type"})
})
public class Integration {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "project_id", nullable = false)
    private UUID projectId;

    @Column(name = "tool_type", nullable = false, length = 50)
    private String toolType;

    @Column(name = "config_json", columnDefinition = "TEXT", nullable = false)
    private String configJson = "{}";

    @Column(nullable = false, length = 30)
    private String status = "CONNECTED";

    @Column(name = "last_health_check")
    private Instant lastHealthCheck = Instant.now();

    public Integration() {}

    public Integration(UUID projectId, String toolType, String configJson, String status) {
        this.projectId = projectId;
        this.toolType = toolType;
        this.configJson = configJson != null ? configJson : "{}";
        this.status = status != null ? status : "CONNECTED";
        this.lastHealthCheck = Instant.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getProjectId() { return projectId; }
    public void setProjectId(UUID projectId) { this.projectId = projectId; }

    public String getToolType() { return toolType; }
    public void setToolType(String toolType) { this.toolType = toolType; }

    public String getConfigJson() { return configJson; }
    public void setConfigJson(String configJson) { this.configJson = configJson; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Instant getLastHealthCheck() { return lastHealthCheck; }
    public void setLastHealthCheck(Instant lastHealthCheck) { this.lastHealthCheck = lastHealthCheck; }
}
