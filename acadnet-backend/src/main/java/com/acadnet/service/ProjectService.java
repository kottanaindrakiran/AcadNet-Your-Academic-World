package com.acadnet.service;

import com.acadnet.model.Project;
import com.acadnet.model.User;
import com.acadnet.repository.ProjectRepository;
import com.acadnet.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
// import org.springframework.data.redis.core.StringRedisTemplate; // Unused
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    // private final StringRedisTemplate redisTemplate; // Unused
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${AI_SERVICE_URL:http://localhost:8001}")
    private String aiServiceUrl;

    public Project createProject(UUID userId, String title, String description, String category, List<String> tags,
            String fileUrl, String filePath, List<String> screenshotUrls) {
        User user = userRepository.findById(userId).orElseThrow();

        Project project = Project.builder()
                .user(user)
                .title(title)
                .description(description)
                .category(category)
                .tags(tags)
                .fileUrl(fileUrl)
                .filePath(filePath)
                .screenshotUrls(screenshotUrls)
                .downloadCount(0)
                .likesCount(0)
                .commentsCount(0)
                .isDeleted(false)
                .build();

        return projectRepository.save(project);
    }

    public Page<Project> getProjects(String category, String search, int page, int size) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by("createdAt").descending());

        if (search != null && !search.isEmpty()) {
            return projectRepository.searchProjects(search, pageRequest);
        } else if (category != null && !category.equals("ALL")) {
            return projectRepository.findByCategoryAndIsDeletedFalse(category, pageRequest);
        }

        return projectRepository.findAll(pageRequest);
    }

    public Project getProject(UUID id) {
        return projectRepository.findById(id).filter(p -> !p.getIsDeleted())
                .orElseThrow(() -> new RuntimeException("Project not found"));
    }

    public List<Project> getRecommendations(UUID userId) {
        User user = userRepository.findById(userId).orElseThrow();

        // Call Python AI Service
        try {
            Map<String, Object> requestLayout = new HashMap<>();
            requestLayout.put("user_interests", user.getInterests() != null ? user.getInterests() : List.of());
            requestLayout.put("user_skills", user.getSkills() != null ? user.getSkills() : List.of());
            requestLayout.put("branch", user.getBranch() != null ? user.getBranch().getName() : "");
            requestLayout.put("exclude_ids", List.of());

            @SuppressWarnings("unchecked")
            Map<String, Object> response = restTemplate.postForObject(
                    aiServiceUrl + "/recommend/projects",
                    requestLayout,
                    Map.class);

            @SuppressWarnings("unchecked")
            List<String> recommendedIdsStr = (List<String>) response.get("recommended_project_ids");
            List<Project> recommended = new ArrayList<>();
            for (String strId : recommendedIdsStr) {
                projectRepository.findById(UUID.fromString(strId)).ifPresent(recommended::add);
            }
            return recommended;

        } catch (Exception e) {
            log.error("AI Service failure, returning fallback projects", e);
            // Fallback: return recent projects
            return projectRepository.findAll(PageRequest.of(0, 10, Sort.by("likesCount").descending())).getContent();
        }
    }

    public List<Project> getProjectsByUserId(UUID userId) {
        return projectRepository.findByUserIdAndIsDeletedFalse(userId);
    }

    public void deleteProject(UUID projectId, UUID userId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));
        if (!project.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized to delete this project");
        }
        project.setIsDeleted(true);
        projectRepository.save(project);
    }
}
