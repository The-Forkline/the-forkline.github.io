package com.forkline.projects;

import com.forkline.config.UserPrincipal;
import com.forkline.integrations.Integration;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/projects")
@CrossOrigin(origins = "*")
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @GetMapping
    public ResponseEntity<List<ProjectDto>> listProjects() {
        List<ProjectDto> list = projectService.getAllProjects().stream()
                .map(ProjectDto::fromEntity)
                .toList();
        return ResponseEntity.ok(list);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProjectDto> getProject(@PathVariable UUID id) {
        return projectService.getProjectById(id)
                .map(ProjectDto::fromEntity)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/integrations")
    public ResponseEntity<List<Integration>> getProjectIntegrations(@PathVariable UUID id) {
        List<Integration> integrations = projectService.getProjectIntegrations(id);
        return ResponseEntity.ok(integrations);
    }

    @PostMapping
    public ResponseEntity<ProjectDto> createProject(
            @Valid @RequestBody CreateProjectRequest req,
            @AuthenticationPrincipal UserPrincipal principal) {
        UUID userId = principal != null ? principal.getId() : null;
        Project created = projectService.createProject(req, userId);
        return ResponseEntity.status(HttpStatus.CREATED).body(ProjectDto.fromEntity(created));
    }
}
