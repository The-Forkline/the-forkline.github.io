package com.forkline.projects;

import com.forkline.audit.AuditLog;
import com.forkline.audit.AuditLogRepository;
import com.forkline.integrations.Integration;
import com.forkline.integrations.IntegrationRepository;
import com.forkline.integrations.ProjectIntegrationManager;
import com.forkline.organizations.Organization;
import com.forkline.organizations.OrganizationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final OrganizationRepository organizationRepository;
    private final IntegrationRepository integrationRepository;
    private final ProjectIntegrationManager integrationManager;
    private final AuditLogRepository auditLogRepository;

    public ProjectService(
            ProjectRepository projectRepository,
            OrganizationRepository organizationRepository,
            IntegrationRepository integrationRepository,
            ProjectIntegrationManager integrationManager,
            AuditLogRepository auditLogRepository) {
        this.projectRepository = projectRepository;
        this.organizationRepository = organizationRepository;
        this.integrationRepository = integrationRepository;
        this.integrationManager = integrationManager;
        this.auditLogRepository = auditLogRepository;
    }

    public List<Project> getAllProjects() {
        return projectRepository.findAll();
    }

    public List<Project> getProjectsByOrganization(UUID organizationId) {
        return projectRepository.findByOrganizationId(organizationId);
    }

    public Optional<Project> getProjectById(UUID id) {
        return projectRepository.findById(id);
    }

    public Optional<Project> getProjectBySlug(String slug) {
        return projectRepository.findBySlug(slug);
    }

    public List<Integration> getProjectIntegrations(UUID projectId) {
        return integrationRepository.findByProjectId(projectId);
    }

    @Transactional
    public Project createProject(CreateProjectRequest req, UUID creatorUserId) {
        UUID orgId = req.getOrganizationId();
        if (orgId == null) {
            // Find or create default organization
            Organization defaultOrg = organizationRepository.findBySlug("default-org")
                    .orElseGet(() -> organizationRepository.save(new Organization("Default Organization", "default-org")));
            orgId = defaultOrg.getId();
        }

        if (projectRepository.existsByOrganizationIdAndSlug(orgId, req.getSlug())) {
            throw new IllegalArgumentException("Project slug already exists in this organization: " + req.getSlug());
        }

        Project project = new Project(orgId, req.getName(), req.getSlug(), req.getDescription(), req.getRuntimeType());
        if (req.getVisibility() != null) {
            project.setVisibility(req.getVisibility());
        }
        if (req.getEntryPoint() != null) {
            project.setEntryPoint(req.getEntryPoint());
        }

        Project savedProject = projectRepository.save(project);

        // Provision isolated DevOps integration targets
        integrationManager.provisionProjectIntegrations(savedProject);

        // Record audit log
        auditLogRepository.save(new AuditLog(
                savedProject.getId(),
                creatorUserId,
                "PROJECT_CREATED",
                String.format("{\"project_name\": \"%s\", \"slug\": \"%s\"}", savedProject.getName(), savedProject.getSlug())
        ));

        return savedProject;
    }
}
