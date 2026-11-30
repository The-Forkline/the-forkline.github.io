package com.forkline.config;

import com.forkline.integrations.IntegrationRepository;
import com.forkline.integrations.ProjectIntegrationManager;
import com.forkline.organizations.Membership;
import com.forkline.organizations.MembershipRepository;
import com.forkline.organizations.Organization;
import com.forkline.organizations.OrganizationRepository;
import com.forkline.projects.Project;
import com.forkline.projects.ProjectRepository;
import com.forkline.users.User;
import com.forkline.users.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;
    private final MembershipRepository membershipRepository;
    private final ProjectRepository projectRepository;
    private final IntegrationRepository integrationRepository;
    private final ProjectIntegrationManager integrationManager;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            UserRepository userRepository,
            OrganizationRepository organizationRepository,
            MembershipRepository membershipRepository,
            ProjectRepository projectRepository,
            IntegrationRepository integrationRepository,
            ProjectIntegrationManager integrationManager,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.organizationRepository = organizationRepository;
        this.membershipRepository = membershipRepository;
        this.projectRepository = projectRepository;
        this.integrationRepository = integrationRepository;
        this.integrationManager = integrationManager;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        log.info("Initializing Forkline Master Foundation...");

        // 1. Seed Default Organization
        Organization org = organizationRepository.findBySlug("default-org")
                .orElseGet(() -> {
                    Organization o = new Organization("Forkline Core Organization", "default-org");
                    return organizationRepository.save(o);
                });

        // 2. Seed Super Admin User
        User admin = userRepository.findByUsername("admin")
                .orElseGet(() -> {
                    User u = new User(
                            "admin",
                            "admin@forkline.dev",
                            passwordEncoder.encode("admin123"),
                            "Forkline Administrator",
                            "SUPER_ADMIN"
                    );
                    User saved = userRepository.save(u);
                    membershipRepository.save(new Membership(org.getId(), saved.getId(), "SUPER_ADMIN"));
                    log.info("Created default administrator account: admin / admin123");
                    return saved;
                });

        // Also ensure developer user 'ramlokesh05' exists
        userRepository.findByUsername("ramlokesh05")
                .orElseGet(() -> {
                    User dev = new User(
                            "ramlokesh05",
                            "karrilokesh2006@gmail.com",
                            passwordEncoder.encode("admin123"),
                            "Ram Lokesh",
                            "DEVOPS_ENGINEER"
                    );
                    User saved = userRepository.save(dev);
                    membershipRepository.save(new Membership(org.getId(), saved.getId(), "DEVOPS_ENGINEER"));
                    log.info("Created primary developer account: ramlokesh05 / admin123");
                    return saved;
                });

        // 3. Purge all sample data sets (remove any projects that are not this actual project)
        List<Project> existingProjects = projectRepository.findAll();
        for (Project p : existingProjects) {
            if (!"blue-and-green".equals(p.getSlug())) {
                var integrations = integrationRepository.findByProjectId(p.getId());
                integrationRepository.deleteAll(integrations);
                projectRepository.delete(p);
                log.info("Purged sample project: {} ({})", p.getName(), p.getSlug());
            }
        }

        // 4. Seed and configure THIS VERY PROJECT as the primary real repository
        seedProjectIfNotExists(org, "Blue & Green Release Platform", "blue-and-green",
                "Real-world Zero-Downtime Blue/Green Deployment with live Ingress load balancer (:80), Jenkins CI/CD (:8085), AWS Terraform IaC, Docker containers, Ansible automation, Prometheus, Grafana, and Nagios monitoring.",
                "python", "app/app.py", "blue-green-deployment", "blue-app,green-app", "blue-green-production");

        log.info("Forkline Foundation initialization complete. Only real repository loaded.");
    }

    private void seedProjectIfNotExists(
            Organization org, String name, String slug, String description,
            String runtimeType, String entryPoint, String jenkinsJob, String prometheusJob, String grafanaUid) {
        if (!projectRepository.existsByOrganizationIdAndSlug(org.getId(), slug)) {
            Project p = new Project(org.getId(), name, slug, description, runtimeType);
            p.setEntryPoint(entryPoint);
            p.setGitRepoName(slug);
            p.setJenkinsJob(jenkinsJob);
            p.setPrometheusJob(prometheusJob);
            p.setGrafanaUid(grafanaUid);
            Project saved = projectRepository.save(p);
            integrationManager.provisionProjectIntegrations(saved);
            log.info("Seeded project: {} with complete isolated integrations", slug);
        }
    }
}
