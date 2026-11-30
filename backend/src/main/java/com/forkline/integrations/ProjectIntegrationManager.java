package com.forkline.integrations;

import com.forkline.projects.Project;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class ProjectIntegrationManager {

    private static final Logger log = LoggerFactory.getLogger(ProjectIntegrationManager.class);

    private final IntegrationRepository integrationRepository;

    public ProjectIntegrationManager(IntegrationRepository integrationRepository) {
        this.integrationRepository = integrationRepository;
    }

    /**
     * Initializes all isolated DevOps integration namespaces for a newly created project.
     */
    @Transactional
    public void provisionProjectIntegrations(Project project) {
        UUID projectId = project.getId();
        String slug = project.getSlug();
        String runtime = project.getRuntimeType();

        log.info("Provisioning isolated DevOps namespaces for project: {} ({}) [Runtime: {}]", project.getName(), slug, runtime);

        // 1. Git Engine Integration (Forgejo / Gitea)
        String gitConfig = String.format("{\"repo_name\": \"%s\", \"server\": \"http://127.0.0.1:3001\", \"clone_http\": \"http://127.0.0.1:3001/ramlokesh05/%s.git\"}", slug, slug);
        saveOrUpdateIntegration(projectId, "git", gitConfig, "CONNECTED");

        // 2. Jenkins CI/CD Integration
        String jenkinsJob = project.getJenkinsJob() != null ? project.getJenkinsJob() : slug + "-pipeline";
        String jenkinsConfig = String.format("{\"job_name\": \"%s\", \"server\": \"http://127.0.0.1:8085\", \"webhook_path\": \"/project/%s\"}", jenkinsJob, slug);
        saveOrUpdateIntegration(projectId, "jenkins", jenkinsConfig, "CONNECTED");

        // 3. Prometheus Monitoring Integration
        String promJob = project.getPrometheusJob() != null ? project.getPrometheusJob() : slug + "-app";
        String promConfig = String.format("{\"scrape_job\": \"%s\", \"metrics_path\": \"/metrics\", \"project_label\": \"%s\"}", promJob, projectId);
        saveOrUpdateIntegration(projectId, "prometheus", promConfig, "CONNECTED");

        // 4. Grafana Dashboards Integration
        String grafanaUid = project.getGrafanaUid() != null ? project.getGrafanaUid() : slug + "-dashboard";
        String grafanaConfig = String.format("{\"dashboard_uid\": \"%s\", \"folder\": \"%s\", \"embed_url\": \"http://127.0.0.1:3000/d/%s\"}", grafanaUid, slug, grafanaUid);
        saveOrUpdateIntegration(projectId, "grafana", grafanaConfig, "CONNECTED");

        // 5. Nagios Infrastructure Checks
        String nagiosConfig = String.format("{\"host_name\": \"%s-node\", \"check_service\": \"check_http\", \"port\": 8000}", slug);
        saveOrUpdateIntegration(projectId, "nagios", nagiosConfig, "CONNECTED");

        // 6. Ansible Automation Inventory
        String ansibleConfig = String.format("{\"inventory\": \"inventories/%s.ini\", \"playbook\": \"playbooks/%s_deploy.yml\"}", slug, slug);
        saveOrUpdateIntegration(projectId, "ansible", ansibleConfig, "CONFIGURED");

        // 7. S3 Artifacts Namespace
        String s3Config = String.format("{\"bucket\": \"forkline-artifacts\", \"prefix\": \"projects/%s/\"}", projectId);
        saveOrUpdateIntegration(projectId, "s3", s3Config, "CONFIGURED");

        // 8. Isolated Preview Environment
        String previewConfig = String.format("{\"runtime\": \"%s\", \"entry_point\": \"%s\", \"status\": \"READY\"}", runtime, project.getEntryPoint());
        saveOrUpdateIntegration(projectId, "preview", previewConfig, "READY");

        // 9. AI Context Namespace
        String aiConfig = String.format("{\"context_id\": \"ctx-%s\", \"indexed_files\": 0, \"model\": \"gemini-devops\"}", projectId);
        saveOrUpdateIntegration(projectId, "ai", aiConfig, "READY");

        log.info("Successfully provisioned 9 isolated integrations for project {}", slug);
    }

    private void saveOrUpdateIntegration(UUID projectId, String toolType, String configJson, String status) {
        Integration integration = integrationRepository.findByProjectIdAndToolType(projectId, toolType)
                .orElse(new Integration(projectId, toolType, configJson, status));
        integration.setConfigJson(configJson);
        integration.setStatus(status);
        integrationRepository.save(integration);
    }
}
