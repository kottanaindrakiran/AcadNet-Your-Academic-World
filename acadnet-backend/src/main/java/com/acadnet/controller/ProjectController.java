package com.acadnet.controller;

import com.acadnet.model.Project;
import com.acadnet.security.UserPrincipal;
import com.acadnet.service.ProjectService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;

    @PostMapping
    public ResponseEntity<?> createProject(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam("category") String category,
            @RequestParam("tags") List<String> tags,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "screenshots", required = false) List<MultipartFile> screenshots) {

        // In real impl, upload media to Supabase Storage first.
        String fileUrl = "mock_url";
        String filePath = "mock_path";
        List<String> screenshotUrls = List.of();

        Project project = projectService.createProject(
                userPrincipal.getId(), title, description, category, tags, fileUrl, filePath, screenshotUrls);
        return ResponseEntity.ok(project);
    }

    @GetMapping
    public ResponseEntity<Page<Project>> getProjects(
            @RequestParam(defaultValue = "ALL") String category,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(projectService.getProjects(category, search, page, size));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Project> getProject(@PathVariable UUID id) {
        return ResponseEntity.ok(projectService.getProject(id));
    }

    @GetMapping("/recommended")
    public ResponseEntity<List<Project>> getRecommendedProjects(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        return ResponseEntity.ok(projectService.getRecommendations(userPrincipal.getId()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProject(@PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        try {
            projectService.deleteProject(id, userPrincipal.getId());
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
