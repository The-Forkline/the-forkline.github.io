package com.forkline;

import com.forkline.auth.AuthService;
import com.forkline.auth.dto.AuthResponse;
import com.forkline.auth.dto.LoginRequest;
import com.forkline.auth.dto.SignupRequest;
import com.forkline.integrations.Integration;
import com.forkline.projects.CreateProjectRequest;
import com.forkline.projects.Project;
import com.forkline.projects.ProjectService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("dev")
class ForklineApplicationTests {

    @Autowired
    private AuthService authService;

    @Autowired
    private ProjectService projectService;

    @Test
    void contextLoads() {
        assertNotNull(authService);
        assertNotNull(projectService);
    }

    @Test
    void testInitialAdminLogin() {
        LoginRequest req = new LoginRequest();
        req.setUsernameOrEmail("admin");
        req.setPassword("admin123");
        AuthResponse res = authService.login(req);
        assertNotNull(res);
        assertNotNull(res.token());
        assertEquals("admin", res.username());
        assertEquals("SUPER_ADMIN", res.role());
    }

    @Test
    void testUserRegistrationAndLogin() {
        SignupRequest signup = new SignupRequest();
        signup.setUsername("testdev");
        signup.setEmail("testdev@forkline.dev");
        signup.setPassword("password123");
        signup.setFullName("Test Developer");

        AuthResponse signupRes = authService.register(signup);
        assertNotNull(signupRes.token());
        assertEquals("testdev", signupRes.username());

        LoginRequest login = new LoginRequest();
        login.setUsernameOrEmail("testdev");
        login.setPassword("password123");
        AuthResponse loginRes = authService.login(login);
        assertNotNull(loginRes.token());
    }

    @Test
    void testProjectCreationAndIsolatedIntegrationProvisioning() {
        CreateProjectRequest req = new CreateProjectRequest();
        req.setName("FinTech Core Services");
        req.setSlug("fintech-core");
        req.setDescription("High throughput financial transaction engine");
        req.setRuntimeType("java");
        req.setEntryPoint("Application.java");

        Project p = projectService.createProject(req, null);
        assertNotNull(p.getId());
        assertEquals("fintech-core", p.getSlug());
        assertEquals("java", p.getRuntimeType());

        // Verify that ProjectIntegrationManager provisioned 9 isolated integration targets
        List<Integration> integrations = projectService.getProjectIntegrations(p.getId());
        assertEquals(9, integrations.size());
        assertTrue(integrations.stream().anyMatch(i -> i.getToolType().equals("jenkins")));
        assertTrue(integrations.stream().anyMatch(i -> i.getToolType().equals("prometheus")));
        assertTrue(integrations.stream().anyMatch(i -> i.getToolType().equals("grafana")));
        assertTrue(integrations.stream().anyMatch(i -> i.getToolType().equals("nagios")));
    }
}
