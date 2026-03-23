package com.acadnet.controller;

import com.acadnet.model.Post;
import com.acadnet.model.Project;
import com.acadnet.model.User;
import com.acadnet.security.UserPrincipal;
import com.acadnet.service.PostService;
import com.acadnet.service.ProjectService;
import com.acadnet.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final PostService postService;
    private final ProjectService projectService;

    @GetMapping("/{id}")
    public ResponseEntity<?> getUserProfile(@PathVariable UUID id) {
        try {
            User user = userService.getUserById(id);
            user.setPasswordHash(null);
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/{id}/posts")
    public ResponseEntity<List<Post>> getUserPosts(@PathVariable UUID id) {
        return ResponseEntity.ok(postService.getPostsByUserId(id));
    }

    @GetMapping("/{id}/projects")
    public ResponseEntity<List<Project>> getUserProjects(@PathVariable UUID id) {
        return ResponseEntity.ok(projectService.getProjectsByUserId(id));
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(@AuthenticationPrincipal UserPrincipal currentUser,
            @RequestBody User userData) {
        try {
            User updatedUser = userService.updateUserProfile(currentUser.getId(), userData);
            updatedUser.setPasswordHash(null);
            return ResponseEntity.ok(updatedUser);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/profile-picture")
    public ResponseEntity<?> updateProfilePicture(@AuthenticationPrincipal UserPrincipal currentUser,
            @RequestBody Map<String, String> payload) {
        User updatedUser = userService.updateProfilePicture(currentUser.getId(), payload.get("url"));
        updatedUser.setPasswordHash(null);
        return ResponseEntity.ok(updatedUser);
    }

    @PutMapping("/cover-photo")
    public ResponseEntity<?> updateCoverPhoto(@AuthenticationPrincipal UserPrincipal currentUser,
            @RequestBody Map<String, String> payload) {
        User updatedUser = userService.updateCoverPhoto(currentUser.getId(), payload.get("url"));
        updatedUser.setPasswordHash(null);
        return ResponseEntity.ok(updatedUser);
    }

    @PutMapping("/privacy")
    public ResponseEntity<?> updatePrivacy(@AuthenticationPrincipal UserPrincipal currentUser,
            @RequestBody Map<String, String> payload) {
        User updatedUser = userService.updatePrivacy(currentUser.getId(), payload.get("profileVisibility"),
                payload.get("messagePermission"));
        updatedUser.setPasswordHash(null);
        return ResponseEntity.ok(updatedUser);
    }

    @PutMapping("/fcm-token")
    public ResponseEntity<?> updateFcmToken(@AuthenticationPrincipal UserPrincipal currentUser,
            @RequestBody Map<String, String> payload) {
        User updatedUser = userService.updateFcmToken(currentUser.getId(), payload.get("fcmToken"));
        updatedUser.setPasswordHash(null);
        return ResponseEntity.ok(updatedUser);
    }

    @GetMapping("/discover")
    public ResponseEntity<?> discoverUsers(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String type,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(userService.discoverUsersPaged(q, type, page, size));
    }

    // Additional endpoints for Follows, Blocks, Suggestions will go to a
    // specialized service or be mapped here.
}
